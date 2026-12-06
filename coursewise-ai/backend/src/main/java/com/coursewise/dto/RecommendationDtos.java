package com.coursewise.dto;

import java.util.List;
import java.util.Map;

public class RecommendationDtos {

    public record RecommendationItemDto(
            Long courseId,
            String title,
            String platform,
            String category,
            String difficulty,
            Integer durationHours,
            Double rating,
            Double price,
            String language,
            String thumbnailUrl,
            List<String> skills,
            Double contentScore,
            Double collaborativeScore,
            Double recommendationScore,
            String reason
    ) {}

    public record RecommendationResponseDto(
            String algorithmUsed,
            boolean coldStart,
            Map<String, Double> weights,
            List<RecommendationItemDto> recommendations
    ) {}

    public record LearningPathCourseDto(
            Long courseId,
            String title,
            String platform,
            String difficulty,
            Integer durationHours,
            Double rating,
            List<String> skills
    ) {}

    public record LearningPathStepDto(
            Integer step,
            String topic,
            List<String> targetSkills,
            Integer estimatedHours,
            String status,
            List<LearningPathCourseDto> courses
    ) {}

    public record LearningPathResponseDto(
            String careerGoal,
            Integer totalSteps,
            Integer estimatedTotalHours,
            List<LearningPathStepDto> steps
    ) {}

    public record RefreshRequest(
            Double contentWeight,
            Double collaborativeWeight,
            Integer topK,
            String mode
    ) {}
}
