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
