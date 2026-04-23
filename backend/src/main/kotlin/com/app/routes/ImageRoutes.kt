package com.app.routes

import com.app.models.*
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.transactions.transaction
import java.time.Instant

private fun getTagsForImage(imageId: Int): List<String> {
    val tagIds = ImageTags.selectAll()
        .where { ImageTags.imageId eq imageId }
        .map { it[ImageTags.tagId] }
    return if (tagIds.isEmpty()) emptyList()
    else Tags.selectAll().where { Tags.id inList tagIds }.map { it[Tags.name] }
}

private fun findOrCreateTag(name: String): Int {
    val trimmed = name.trim()
    return Tags.selectAll().where { Tags.name eq trimmed }.firstOrNull()?.get(Tags.id)
        ?: Tags.insert { it[Tags.name] = trimmed }[Tags.id]
}

private fun setImageTags(imageId: Int, tagNames: List<String>) {
    ImageTags.deleteWhere { ImageTags.imageId eq imageId }
    tagNames.filter { it.isNotBlank() }.forEach { name ->
        val tagId = findOrCreateTag(name)
        ImageTags.insert {
            it[ImageTags.imageId] = imageId
            it[ImageTags.tagId] = tagId
        }
    }
}

private fun rowToImage(row: ResultRow): Image {
    val id = row[Images.id].value
    return Image(
        id = id,
        title = row[Images.title],
        url = row[Images.url],
        description = row[Images.description],
        tags = getTagsForImage(id),
        createdAt = row[Images.createdAt],
        updatedAt = row[Images.updatedAt]
    )
}

fun Application.imageRoutes() {
    routing {
        route("/api/images") {

            // GET /api/images — list all, optionally filtered by tag
            get {
                try {
                    val tagFilter = call.request.queryParameters["tag"]
                    val images = transaction {
                        if (tagFilter != null) {
                            val tagRow = Tags.selectAll().where { Tags.name eq tagFilter }.firstOrNull()
                            if (tagRow == null) return@transaction emptyList()
                            val tagId = tagRow[Tags.id]
                            val imageIds = ImageTags.selectAll()
                                .where { ImageTags.tagId eq tagId }
                                .map { it[ImageTags.imageId] }
                            if (imageIds.isEmpty()) return@transaction emptyList()
                            Images.selectAll().where { Images.id inList imageIds }
                                .orderBy(Images.id, SortOrder.DESC)
                                .map { rowToImage(it) }
                        } else {
                            Images.selectAll()
                                .orderBy(Images.id, SortOrder.DESC)
                                .map { rowToImage(it) }
                        }
                    }
                    call.respond(HttpStatusCode.OK, images)
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected error: ${e.message}"))
                }
            }

            // POST /api/images — create a new image
            post {
                try {
                    val body = call.receive<CreateImageRequest>()
                    if (body.title.isBlank() || body.url.isBlank()) {
                        call.respond(HttpStatusCode.BadRequest, ErrorResponse("title and url are required"))
                        return@post
                    }
                    val image = transaction {
                        val now = Instant.now().toString()
                        val stmt = Images.insert {
                            it[Images.title] = body.title
                            it[Images.url] = body.url
                            it[Images.description] = body.description
                            it[Images.createdAt] = now
                            it[Images.updatedAt] = now
                        }
                        val newId = stmt[Images.id].value
                        setImageTags(newId, body.tags)
                        Image(
                            id = newId,
                            title = body.title,
                            url = body.url,
                            description = body.description,
                            tags = body.tags.filter { it.isNotBlank() }.map { it.trim() },
                            createdAt = now,
                            updatedAt = now
                        )
                    }
                    call.respond(HttpStatusCode.Created, image)
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected error: ${e.message}"))
                }
            }

            // GET /api/images/:id — get a single image
            get("/{id}") {
                try {
                    val id = call.parameters["id"]?.toIntOrNull()
                        ?: return@get call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid id"))
                    val image = transaction {
                        Images.selectAll().where { Images.id eq id }.firstOrNull()?.let { rowToImage(it) }
                    }
                    if (image == null) {
                        call.respond(HttpStatusCode.NotFound, ErrorResponse("Image not found"))
                    } else {
                        call.respond(HttpStatusCode.OK, image)
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected error: ${e.message}"))
                }
            }

            // PUT /api/images/:id — update an image
            put("/{id}") {
                try {
                    val id = call.parameters["id"]?.toIntOrNull()
                        ?: return@put call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid id"))
                    val body = call.receive<UpdateImageRequest>()
                    val image = transaction {
                        val existing = Images.selectAll().where { Images.id eq id }.firstOrNull()
                            ?: return@transaction null
                        val now = Instant.now().toString()
                        Images.update({ Images.id eq id }) {
                            it[Images.title] = body.title ?: existing[Images.title]
                            it[Images.url] = body.url ?: existing[Images.url]
                            it[Images.description] = body.description ?: existing[Images.description]
                            it[Images.updatedAt] = now
                        }
                        if (body.tags != null) {
                            setImageTags(id, body.tags)
                        }
                        Images.selectAll().where { Images.id eq id }.firstOrNull()?.let { rowToImage(it) }
                    }
                    if (image == null) {
                        call.respond(HttpStatusCode.NotFound, ErrorResponse("Image not found"))
                    } else {
                        call.respond(HttpStatusCode.OK, image)
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected error: ${e.message}"))
                }
            }

            // DELETE /api/images/:id — delete an image
            delete("/{id}") {
                try {
                    val id = call.parameters["id"]?.toIntOrNull()
                        ?: return@delete call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid id"))
                    val deleted = transaction {
                        val exists = Images.selectAll().where { Images.id eq id }.firstOrNull() != null
                        if (!exists) return@transaction false
                        ImageTags.deleteWhere { ImageTags.imageId eq id }
                        Images.deleteWhere { Images.id eq id }
                        true
                    }
                    if (!deleted) {
                        call.respond(HttpStatusCode.NotFound, ErrorResponse("Image not found"))
                    } else {
                        call.respond(HttpStatusCode.NoContent)
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected error: ${e.message}"))
                }
            }
        }
    }
}
