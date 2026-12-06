package com.coursewise.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public class InteractionDtos {

    public record ReviewRequest(
            @NotNull(message = "Course ID is required")
            Long courseId,
            @NotNull @DecimalMin("1.0") @DecimalMax("5.0")
            BigDecimal rating,
            @NotBlank(message = "Review comment is required")
            String comment
    ) {}

    public record ReviewDto(
            Long id,
            Long courseId,
            String courseTitle,
            Long userId,
            String userName,
            BigDecimal rating,
            String comment,
            Instant createdAt
    ) {}

    public record ProgressRequest(
            @NotNull(message = "Course ID is required")
            Long courseId,
            @NotBlank(message = "Status is required")
            String status,
            @Min(0) @Max(100)
            Integer progressPercent
    ) {}

    public record ProgressDto(
            Long id,
            CourseDtos.CourseDto course,
            String status,
            Integer progressPercent,
            Instant completedAt,
            Instant updatedAt
    ) {}

    public record InteractionRequest(
            @NotNull Long courseId,
            @NotBlank String interactionType
    ) {}

    public record WishlistItemDto(
            Long id,
            CourseDtos.CourseDto course,
            Instant savedAt
    ) {}
}
