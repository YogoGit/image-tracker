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
