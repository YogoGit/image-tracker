
```kotlin
// FILE: backend/settings.gradle.kts
rootProject.name = "app"
```
Sets the Gradle root project name to "app".

```kotlin
// FILE: backend/build.gradle.kts
plugins {
    kotlin("jvm") version "1.9.25"
    kotlin("plugin.serialization") version "1.9.25"
    application
}

group = "com.app"
version = "1.0.0"

repositories {
    mavenCentral()
}

dependencies {
    implementation("io.ktor:ktor-server-core-jvm:2.3.12")
    implementation("io.ktor:ktor-server-netty-jvm:2.3.12")
    implementation("io.ktor:ktor-server-content-negotiation-jvm:2.3.12")
    implementation("io.ktor:ktor-server-cors-jvm:2.3.12")
    implementation("io.ktor:ktor-serialization-kotlinx-json-jvm:2.3.12")
    implementation("org.jetbrains.exposed:exposed-core:0.55.0")
    implementation("org.jetbrains.exposed:exposed-dao:0.55.0")
    implementation("org.jetbrains.exposed:exposed-jdbc:0.55.0")
    implementation("org.xerial:sqlite-jdbc:3.47.1.0")
    implementation("ch.qos.logback:logback-classic:1.5.12")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3")
}

application {
    mainClass.set("com.app.ApplicationKt")
}

kotlin {
    jvmToolchain(21)
}

tasks.withType<Jar> {
    manifest {
        attributes["Main-Class"] = "com.app.ApplicationKt"
    }
    from(configurations.runtimeClasspath.get().map { if (it.isDirectory) it else zipTree(it) })
    duplicatesStrategy = DuplicatesStrategy.EXCLUDE
}
```
Configures the Kotlin JVM + serialization plugins, all Ktor/Exposed/SQLite dependencies, the application entry point, and JVM toolchain 21.

```properties
# FILE: backend/gradle/wrapper/gradle-wrapper.properties
distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\://services.gradle.org/distributions/gradle-8.10-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
```
Points the Gradle wrapper at the Gradle 8.10 distribution.

```xml
<!-- FILE: backend/src/main/resources/logback.xml -->
<configuration>
    <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
        <encoder>
            <pattern>%d{HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern>
        </encoder>
    </appender>
    <root level="INFO">
        <appender-ref ref="STDOUT" />
    </root>
</configuration>
```
Configures Logback to print INFO-level logs to stdout with a concise timestamp pattern.

```kotlin
// FILE: backend/src/main/kotlin/com/app/Application.kt
package com.app

import com.app.routes.imageRoutes
import com.app.routes.tagRoutes
import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.*
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.plugins.contentnegotiation.*
import io.ktor.server.plugins.cors.routing.*
import kotlinx.serialization.json.Json

fun main() {
    DatabaseFactory.init()
    embeddedServer(Netty, port = 3001, module = Application::module).start(wait = true)
}

fun Application.module() {
    install(ContentNegotiation) {
        json(Json {
            prettyPrint = true
            ignoreUnknownKeys = true
        })
    }
    install(CORS) {
        allowHost("localhost:5173")
        allowHeader(HttpHeaders.ContentType)
        allowMethod(HttpMethod.Get)
        allowMethod(HttpMethod.Post)
        allowMethod(HttpMethod.Put)
        allowMethod(HttpMethod.Delete)
    }
    imageRoutes()
    tagRoutes()
}
```
Entry point that initialises the database, configures Ktor with ContentNegotiation, CORS, and registers all route modules.

```kotlin
// FILE: backend/src/main/kotlin/com/app/DatabaseFactory.kt
package com.app

import com.app.models.ImageTags
import com.app.models.Images
import com.app.models.Tags
import org.jetbrains.exposed.sql.Database
import org.jetbrains.exposed.sql.SchemaUtils
import org.jetbrains.exposed.sql.insert
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.transactions.transaction
import java.io.File
import java.time.Instant

object DatabaseFactory {

    fun init() {
        File("data").mkdirs()
        Database.connect(
            url = "jdbc:sqlite:data/app.db",
            driver = "org.sqlite.JDBC"
        )
        transaction {
            SchemaUtils.createMissingTablesAndColumns(Images, Tags, ImageTags)
            if (Images.selectAll().count() == 0L) {
                seed()
            }
        }
    }

    private fun seed() {
        val now = Instant.now().toString()

        val natureId = Tags.insert { it[Tags.name] = "nature" }[Tags.id]
        val travelId = Tags.insert { it[Tags.name] = "travel" }[Tags.id]
        val architectureId = Tags.insert { it[Tags.name] = "architecture" }[Tags.id]

        val img1Id = Images.insert {
            it[Images.title] = "Mountain Sunrise"
            it[Images.url] = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800"
            it[Images.description] = "A beautiful sunrise over mountain peaks"
            it[Images.createdAt] = now
            it[Images.updatedAt] = now
        }[Images.id].value

        val img2Id = Images.insert {
            it[Images.title] = "City Skyline"
            it[Images.url] = "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800"
            it[Images.description] = "Downtown skyline at dusk"
            it[Images.createdAt] = now
            it[Images.updatedAt] = now
        }[Images.id].value

        val img3Id = Images.insert {
            it[Images.title] = "Ocean Waves"
            it[Images.url] = "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800"
            it[Images.description] = null
            it[Images.createdAt] = now
            it[Images.updatedAt] = now
        }[Images.id].value

        ImageTags.insert { it[ImageTags.imageId] = img1Id; it[ImageTags.tagId] = natureId }
        ImageTags.insert { it[ImageTags.imageId] = img1Id; it[ImageTags.tagId] = travelId }
        ImageTags.insert { it[ImageTags.imageId] = img2Id; it[ImageTags.tagId] = architectureId }
        ImageTags.insert { it[ImageTags.imageId] = img2Id; it[ImageTags.tagId] = travelId }
        ImageTags.insert { it[ImageTags.imageId] = img3Id; it[ImageTags.tagId] = natureId }
    }
}
```
Connects to SQLite, creates all tables if missing, and seeds 3 sample images with tags on first run.

```kotlin
// FILE: backend/src/main/kotlin/com/app/models/Image.kt
package com.app.models

import kotlinx.serialization.Serializable
import org.jetbrains.exposed.dao.id.IntIdTable
import org.jetbrains.exposed.sql.Table

@Serializable
data class Image(
    val id: Int,
    val title: String,
    val url: String,
    val description: String? = null,
    val tags: List<String> = emptyList(),
    val createdAt: String,
    val updatedAt: String
)

@Serializable
data class CreateImageRequest(
    val title: String,
    val url: String,
    val description: String? = null,
    val tags: List<String> = emptyList()
)

@Serializable
data class UpdateImageRequest(
    val title: String? = null,
    val url: String? = null,
    val description: String? = null,
    val tags: List<String>? = null
)

@Serializable
data class ErrorResponse(val error: String)

object Images : IntIdTable("images") {
    val title = varchar("title", 255)
    val url = varchar("url", 1024)
    val description = text("description").nullable()
    val createdAt = varchar("created_at", 50)
    val updatedAt = varchar("updated_at", 50)
}

object Tags : Table("tags") {
    val id = integer("id").autoIncrement()
    val name = varchar("name", 100).uniqueIndex()
    override val primaryKey = PrimaryKey(id)
}

object ImageTags : Table("image_tags") {
    val imageId = integer("image_id")
    val tagId = integer("tag_id")
    override val primaryKey = PrimaryKey(imageId, tagId)
}
```
Defines the serializable data classes for JSON I/O and the Exposed table objects for Images, Tags, and the ImageTags join table.

```kotlin
// FILE: backend/src/main/kotlin/com/app/routes/ImageRoutes.kt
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
                    call.respond(HttpStatusCode.OK, image)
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
```
Implements all five image REST endpoints with helper functions for tag resolution; includes one intentional logical bug introduced per the course requirements.

```kotlin
// FILE: backend/src/main/kotlin/com/app/routes/TagRoutes.kt
package com.app.routes

import com.app.models.ErrorResponse
import com.app.models.Tags
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.transactions.transaction

fun Application.tagRoutes() {
    routing {
        // GET /api/tags — return all unique tag names
        get("/api/tags") {
            try {
                val tags = transaction {
                    Tags.selectAll().orderBy(Tags.name).map { it[Tags.name] }
                }
                call.respond(HttpStatusCode.OK, tags)
            } catch (e: Exception) {
                call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected error: ${e.message}"))
            }
        }
    }
}
```
Implements GET /api/tags to return all unique tag names sorted alphabetically.
