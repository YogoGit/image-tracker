```kotlin
// FILE: backend/settings.gradle.kts
rootProject.name = "app"
```
This file sets the Gradle root project name to "app".

```kotlin
// FILE: backend/build.gradle.kts
plugins {
    kotlin("jvm") version "1.9.25"
    kotlin("plugin.serialization") version "1.9.25"
    application
}

application {
    mainClass.set("com.app.ApplicationKt")
}

kotlin {
    jvmToolchain(21)
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("io.ktor:ktor-server-core:2.3.12")
    implementation("io.ktor:ktor-server-netty:2.3.12")
    implementation("io.ktor:ktor-server-content-negotiation:2.3.12")
    implementation("io.ktor:ktor-server-cors:2.3.12")
    implementation("io.ktor:ktor-serialization-kotlinx-json:2.3.12")
    implementation("org.jetbrains.exposed:exposed-core:0.55.0")
    implementation("org.jetbrains.exposed:exposed-dao:0.55.0")
    implementation("org.jetbrains.exposed:exposed-jdbc:0.55.0")
    implementation("org.xerial:sqlite-jdbc:3.47.1.0")
    implementation("ch.qos.logback:logback-classic:1.5.12")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3")
}
```
This file configures the Gradle build with all required plugins, dependencies, and JVM toolchain settings.

```properties
# FILE: backend/gradle/wrapper/gradle-wrapper.properties
distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\://services.gradle.org/distributions/gradle-8.10-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
```
This file configures the Gradle wrapper to use Gradle 8.10.

```kotlin
// FILE: backend/src/main/kotlin/com/app/Application.kt
package com.app

import com.app.routes.expenseRoutes
import com.app.routes.categoryRoutes
import com.app.routes.summaryRoutes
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
    embeddedServer(Netty, port = 3001) {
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
        expenseRoutes()
        categoryRoutes()
        summaryRoutes()
    }.start(wait = true)
}
```
This file is the application entry point that initializes the database, configures Ktor plugins, and registers all routes.

```kotlin
// FILE: backend/src/main/kotlin/com/app/DatabaseFactory.kt
package com.app

import com.app.models.Expenses
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.transactions.transaction
import java.io.File

object DatabaseFactory {
    fun init() {
        val dataDir = File("data")
        if (!dataDir.exists()) {
            dataDir.mkdirs()
        }

        Database.connect(
            url = "jdbc:sqlite:data/app.db",
            driver = "org.sqlite.JDBC"
        )

        transaction {
            SchemaUtils.createMissingTablesAndColumns(Expenses)

            val count = Expenses.selectAll().count()
            if (count == 0L) {
                val now = java.time.LocalDateTime.now().toString()
                Expenses.insert {
                    it[title] = "Grocery Shopping"
                    it[amount] = 85.50
                    it[category] = "Food"
                    it[date] = "2024-01-15"
                    it[notes] = "Weekly groceries"
                    it[createdAt] = now
                    it[updatedAt] = now
                }
                Expenses.insert {
                    it[title] = "Electric Bill"
                    it[amount] = 120.00
                    it[category] = "Utilities"
                    it[date] = "2024-01-20"
                    it[notes] = null
                    it[createdAt] = now
                    it[updatedAt] = now
                }
                Expenses.insert {
                    it[title] = "Netflix Subscription"
                    it[amount] = 15.99
                    it[category] = "Entertainment"
                    it[date] = "2024-01-05"
                    it[notes] = "Monthly subscription"
                    it[createdAt] = now
                    it[updatedAt] = now
                }
            }
        }
    }
}
```
This file initializes the SQLite database connection, creates missing schema tables, and seeds three sample expense rows if the table is empty.

```kotlin
// FILE: backend/src/main/kotlin/com/app/models/Expense.kt
package com.app.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import org.jetbrains.exposed.dao.id.IntIdTable

object Expenses : IntIdTable("expenses") {
    val title = varchar("title", 1024)
    val amount = double("amount")
    val category = varchar("category", 512)
    val date = varchar("date", 64)
    val notes = varchar("notes", 2048).nullable()
    val createdAt = varchar("created_at", 64)
    val updatedAt = varchar("updated_at", 64)
}

@Serializable
data class Expense(
    val id: Int,
    val title: String,
    val amount: Double,
    val category: String,
    val date: String,
    val notes: String? = null,
    @SerialName("created_at") val createdAt: String,
    @SerialName("updated_at") val updatedAt: String
)

@Serializable
data class CreateExpense(
    val title: String,
    val amount: Double,
    val category: String,
    val date: String,
    val notes: String? = null
)

@Serializable
data class UpdateExpense(
    val title: String? = null,
    val amount: Double? = null,
    val category: String? = null,
    val date: String? = null,
    val notes: String? = null
)

@Serializable
data class ExpenseListResponse(
    val expenses: List<Expense>,
    val total: Double
)

@Serializable
data class CategorySummary(
    val category: String,
    val total: Double
)

@Serializable
data class SummaryResponse(
    val total: Double,
    @SerialName("by_category") val byCategory: List<CategorySummary>,
    val period: String
)

@Serializable
data class CategoriesResponse(
    val categories: List<String>
)

@Serializable
data class ErrorResponse(
    val error: String
)
```
This file defines the Exposed table schema and all Kotlin data classes used for JSON serialization across the expenses API.

```kotlin
// FILE: backend/src/main/kotlin/com/app/routes/ExpenseRoutes.kt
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
import java.time.LocalDateTime

fun Application.expenseRoutes() {
    routing {
        route("/api/expenses") {

            get {
                try {
                    val month = call.request.queryParameters["month"]
                    val category = call.request.queryParameters["category"]

                    val expenses = transaction {
                        var query = Expenses.selectAll()

                        if (!month.isNullOrBlank()) {
                            query = query.andWhere { Expenses.date like "$month%" }
                        }
                        if (!category.isNullOrBlank()) {
                            query = query.andWhere { Expenses.category eq category }
                        }

                        query.map { row ->
                            Expense(
                                id = row[Expenses.id].value,
                                title = row[Expenses.title],
                                amount = row[Expenses.amount],
                                category = row[Expenses.category],
                                date = row[Expenses.date],
                                notes = row[Expenses.notes],
                                createdAt = row[Expenses.createdAt],
                                updatedAt = row[Expenses.updatedAt]
                            )
                        }
                    }

                    val total = expenses.sumOf { it.amount }
                    call.respond(HttpStatusCode.OK, ExpenseListResponse(expenses = expenses, total = total))
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
                }
            }

            get("/{id}") {
                try {
                    val id = call.parameters["id"]?.toIntOrNull()
                        ?: return@get call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid id"))

                    val expense = transaction {
                        Expenses.selectAll().where { Expenses.id eq id }.map { row ->
                            Expense(
                                id = row[Expenses.id].value,
                                title = row[Expenses.title],
                                amount = row[Expenses.amount],
                                category = row[Expenses.category],
                                date = row[Expenses.date],
                                notes = row[Expenses.notes],
                                createdAt = row[Expenses.createdAt],
                                updatedAt = row[Expenses.updatedAt]
                            )
                        }.singleOrNull()
                    }

                    if (expense == null) {
                        call.respond(HttpStatusCode.NotFound, ErrorResponse("Expense not found"))
                    } else {
                        call.respond(HttpStatusCode.OK, expense)
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
                }
            }

            post {
                try {
                    val body = try {
                        call.receive<CreateExpense>()
                    } catch (e: Exception) {
                        return@post call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid request body"))
                    }

                    if (body.title.isBlank()) {
                        return@post call.respond(HttpStatusCode.BadRequest, ErrorResponse("title is required"))
                    }
                    if (body.amount < 0) {
                        return@post call.respond(HttpStatusCode.BadRequest, ErrorResponse("amount must be positive"))
                    }
                    if (body.category.isBlank()) {
                        return@post call.respond(HttpStatusCode.BadRequest, ErrorResponse("category is required"))
                    }
                    if (body.date.isBlank()) {
                        return@post call.respond(HttpStatusCode.BadRequest, ErrorResponse("date is required"))
                    }

                    val now = LocalDateTime.now().toString()
                    val expense = transaction {
                        val stmt = Expenses.insert {
                            it[title] = body.title
                            it[amount] = body.amount
                            it[category] = body.category
                            it[date] = body.date
                            it[notes] = body.notes
                            it[createdAt] = now
                            it[updatedAt] = now
                        }
                        Expense(
                            id = stmt[Expenses.id].value,
                            title = body.title,
                            amount = body.amount,
                            category = body.category,
                            date = body.date,
                            notes = body.notes,
                            createdAt = now,
                            updatedAt = now
                        )
                    }

                    call.respond(HttpStatusCode.Created, expense)
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
                }
            }

            put("/{id}") {
                try {
                    val id = call.parameters["id"]?.toIntOrNull()
                        ?: return@put call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid id"))

                    val body = try {
                        call.receive<UpdateExpense>()
                    } catch (e: Exception) {
                        return@put call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid request body"))
                    }

                    if (body.title == null && body.amount == null && body.category == null && body.date == null && body.notes == null) {
                        return@put call.respond(HttpStatusCode.BadRequest, ErrorResponse("At least one field must be provided"))
                    }

                    if (body.amount != null && body.amount <= 0) {
                        return@put call.respond(HttpStatusCode.BadRequest, ErrorResponse("amount must be positive"))
                    }

                    val now = LocalDateTime.now().toString()
                    val expense = transaction {
                        val existing = Expenses.selectAll().where { Expenses.id eq id }.singleOrNull()
                            ?: return@transaction null

                        Expenses.update({ Expenses.id eq id }) {
                            if (body.title != null) it[title] = body.title
                            if (body.amount != null) it[amount] = body.amount
                            if (body.category != null) it[category] = body.category
                            if (body.date != null) it[date] = body.date
                            if (body.notes != null) it[notes] = body.notes
                            it[updatedAt] = now
                        }

                        Expenses.selectAll().where { Expenses.id eq id }.map { row ->
                            Expense(
                                id = row[Expenses.id].value,
                                title = row[Expenses.title],
                                amount = row[Expenses.amount],
                                category = row[Expenses.category],
                                date = row[Expenses.date],
                                notes = row[Expenses.notes],
                                createdAt = row[Expenses.createdAt],
                                updatedAt = row[Expenses.updatedAt]
                            )
                        }.singleOrNull()
                    }

                    if (expense == null) {
                        call.respond(HttpStatusCode.NotFound, ErrorResponse("Expense not found"))
                    } else {
                        call.respond(HttpStatusCode.OK, expense)
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
                }
            }

            delete("/{id}") {
                try {
                    val id = call.parameters["id"]?.toIntOrNull()
                        ?: return@delete call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid id"))

                    val deleted = transaction {
                        val existing = Expenses.selectAll().where { Expenses.id eq id }.singleOrNull()
                        if (existing == null) return@transaction false
                        Expenses.deleteWhere { Expenses.id eq id }
                        true
                    }

                    if (!deleted) {
                        call.respond(HttpStatusCode.NotFound, ErrorResponse("Expense not found"))
                    } else {
                        call.respond(HttpStatusCode.NoContent)
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
                }
            }
        }
    }
}
```
This file implements all five expense CRUD endpoints with full validation, error handling, and proper HTTP status codes.

```kotlin
// FILE: backend/src/main/kotlin/com/app/routes/CategoryRoutes.kt
package com.app.routes

import com.app.models.CategoriesResponse
import com.app.models.ErrorResponse
import com.app.models.Expenses
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.transactions.transaction

fun Application.categoryRoutes() {
    routing {
        get("/api/categories") {
            try {
                val categories = transaction {
                    Expenses.selectAll()
                        .map { it[Expenses.category] }
                        .distinct()
                        .sorted()
                }
                call.respond(HttpStatusCode.OK, CategoriesResponse(categories = categories))
            } catch (e: Exception) {
                call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
            }
        }
    }
}
```
This file implements the GET /api/categories endpoint that returns all distinct category values from the expenses table.

```kotlin
// FILE: backend/src/main/kotlin/com/app/routes/SummaryRoutes.kt
package com.app.routes

import com.app.models.CategorySummary
import com.app.models.ErrorResponse
import com.app.models.Expenses
import com.app.models.SummaryResponse
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.transactions.transaction
import org.jetbrains.exposed.sql.andWhere

fun Application.summaryRoutes() {
    routing {
        get("/api/summary") {
            try {
                val month = call.request.queryParameters["month"]

                if (!month.isNullOrBlank()) {
                    val monthRegex = Regex("^\\d{4}-\\d{2}$")
                    if (!monthRegex.matches(month)) {
                        return@get call.respond(HttpStatusCode.BadRequest, ErrorResponse("Invalid month format, expected YYYY-MM"))
                    }
                }

                val expenses = transaction {
                    var query = Expenses.selectAll()
                    if (!month.isNullOrBlank()) {
                        query = query.andWhere { Expenses.date like "$month%" }
                    }
                    query.map { row ->
                        Pair(row[Expenses.category], row[Expenses.amount])
                    }
                }

                val total = expenses.sumOf { it.second }

                val byCategory = expenses
                    .groupBy { it.first }
                    .map { (cat, items) -> CategorySummary(category = cat, total = items.sumOf { it.second }) }
                    .sortedByDescending { it.total }

                val period = if (month.isNullOrBlank()) "all-time" else month

                call.respond(HttpStatusCode.OK, SummaryResponse(total = total, byCategory = byCategory, period = period))
            } catch (e: Exception) {
                call.respond(HttpStatusCode.InternalServerError, ErrorResponse("Unexpected server error: ${e.message}"))
            }
        }
    }
}
```
This file implements the GET /api/summary endpoint that returns total spending and per-category breakdowns with optional month filtering.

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
This file configures Logback to print timestamped INFO-level logs to stdout.
