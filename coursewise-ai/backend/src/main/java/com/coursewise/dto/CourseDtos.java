package com.coursewise.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class CourseDtos {

    public record CourseDto(
            Long id,
            String title,
            String description,
            String instructor,
            String platform,
            Long categoryId,
            String category,
            String difficulty,
            Integer durationHours,
            BigDecimal price,
            BigDecimal rating,
            Integer enrollmentCount,
            String courseUrl,
            String thumbnailUrl,
            String language,
            List<String> skills,
            List<String> tags,
            Instant createdAt
    ) {}

    public record CourseRequest(
            @NotBlank(message = "Course title is required")
            String title,
            @NotBlank(message = "Description is required")
            String description,
            @NotBlank(message = "Instructor is required")
            String instructor,
            @NotBlank(message = "Platform is required")
            String platform,
            @NotNull(message = "Category is required")
            Long categoryId,
            @NotBlank(message = "Difficulty is required")
            String difficulty,
            @NotNull @Min(1)
            Integer durationHours,
            @NotNull @DecimalMin("0.0")
            BigDecimal price,
            @DecimalMin("0.0") @DecimalMax("5.0")
            BigDecimal rating,
            Integer enrollmentCount,
            String courseUrl,
            String thumbnailUrl,
            String language,
            List<String> skills,
            List<String> tags
    ) {}

    public record CategoryDto(
            Long id,
            String name,
            String slug,
            String description,
            long courseCount
    ) {}

    public record CategoryRequest(
            @NotBlank(message = "Category name is required")
            String name,
            String description
    ) {}
}
