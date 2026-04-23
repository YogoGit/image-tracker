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
        // GET /api/tags — return all unique tag names sorted alphabetically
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
