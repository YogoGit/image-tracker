package com.app.routes

import com.app.models.ImageTags
import com.app.models.Images
import com.app.models.Tags
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.*
import io.ktor.server.application.*
import io.ktor.server.plugins.contentnegotiation.*
import io.ktor.server.testing.*
import kotlinx.serialization.json.Json
import org.jetbrains.exposed.sql.Database
import org.jetbrains.exposed.sql.SchemaUtils
import org.jetbrains.exposed.sql.transactions.transaction
import java.io.File
import kotlin.test.AfterTest
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertContains

/**
 * Integration tests for the image REST endpoints.
 *
 * The key test is `POST api images returns 201 Created`, which pins the fix for
 * the bug where the POST handler was incorrectly returning HTTP 200 OK instead
 * of HTTP 201 Created as required by the API spec.
 *
 * Each test gets its own SQLite file so that schema setup and data are isolated.
 */
class ImageRoutesTest {

    private lateinit var dbFile: File

    @BeforeTest
    fun setup() {
        // Create a fresh SQLite file for each test — avoids in-memory sharing issues
        // across Ktor's coroutine threads.
        dbFile = File.createTempFile("image-tracker-test-", ".db")
        Database.connect(
            url = "jdbc:sqlite:${dbFile.absolutePath}",
            driver = "org.sqlite.JDBC"
        )
        transaction {
            SchemaUtils.createMissingTablesAndColumns(Images, Tags, ImageTags)
        }
    }

    @AfterTest
    fun teardown() {
        dbFile.delete()
    }

    private fun ApplicationTestBuilder.configureApp() {
        application {
            install(ContentNegotiation) {
                json(Json { ignoreUnknownKeys = true; prettyPrint = true })
            }
            imageRoutes()
            tagRoutes()
        }
    }

    // -------------------------------------------------------------------------
    // Primary regression test — pins the 201 fix
    // -------------------------------------------------------------------------

    @Test
    fun `POST api images returns 201 Created`() = testApplication {
        configureApp()

        val response = client.post("/api/images") {
            contentType(ContentType.Application.Json)
            setBody("""{"title":"Sunset Photo","url":"https://example.com/sunset.jpg"}""")
        }

        assertEquals(
            HttpStatusCode.Created,
            response.status,
            "POST /api/images must return 201 Created per the API spec, not ${response.status.value}"
        )
    }

    // -------------------------------------------------------------------------
    // Supporting tests
    // -------------------------------------------------------------------------

    @Test
    fun `POST api images returns the created image in the response body`() = testApplication {
        configureApp()

        val response = client.post("/api/images") {
            contentType(ContentType.Application.Json)
            setBody("""{"title":"Forest Path","url":"https://example.com/forest.jpg","tags":["nature"]}""")
        }

        assertEquals(HttpStatusCode.Created, response.status)
        val body = response.bodyAsText()
        assertContains(body, "Forest Path")
        assertContains(body, "https://example.com/forest.jpg")
        assertContains(body, "nature")
    }

    @Test
    fun `POST api images returns 400 when title is blank`() = testApplication {
        configureApp()

        val response = client.post("/api/images") {
            contentType(ContentType.Application.Json)
            setBody("""{"title":"  ","url":"https://example.com/img.jpg"}""")
        }

        assertEquals(HttpStatusCode.BadRequest, response.status)
    }

    @Test
    fun `GET api images returns 200 OK`() = testApplication {
        configureApp()

        val response = client.get("/api/images")

        assertEquals(HttpStatusCode.OK, response.status)
    }

    @Test
    fun `GET api images id returns 404 for unknown id`() = testApplication {
        configureApp()

        val response = client.get("/api/images/99999")

        assertEquals(HttpStatusCode.NotFound, response.status)
    }

    @Test
    fun `DELETE api images id returns 204 No Content`() = testApplication {
        configureApp()

        // Create an image first, then delete it by the id in the response
        val createResponse = client.post("/api/images") {
            contentType(ContentType.Application.Json)
            setBody("""{"title":"To Delete","url":"https://example.com/del.jpg"}""")
        }
        assertEquals(HttpStatusCode.Created, createResponse.status)

        val body = createResponse.bodyAsText()
        val id = Regex(""""id"\s*:\s*(\d+)""").find(body)?.groupValues?.get(1)
            ?: error("Could not parse id from response: $body")

        val deleteResponse = client.delete("/api/images/$id")
        assertEquals(HttpStatusCode.NoContent, deleteResponse.status)
    }
}
