package com.coursewise.dto;

import java.util.List;
import java.util.Map;

public class AdminDtos {

    public record AdminDashboardDto(
            long totalUsers,
            long totalStudents,
            long totalCourses,
            long totalCategories,
            long totalReviews,
            long totalRecommendations,
            List<CourseDtos.CourseDto> popularCourses,
            List<InteractionDtos.ReviewDto> recentReviews
    ) {}

    public record AdminUserSummaryDto(
            Long id,
            String fullName,
            String email,
            String role,
            String careerGoal,
            String interestedDomains,
            long completedCourses,
            long savedCourses,
            boolean onboardingCompleted
    ) {}

    public record StudentDashboardDto(
            ProfileDtos.ProfileDto profile,
            List<RecommendationDtos.RecommendationItemDto> recommendations,
            String algorithmUsed,
            List<CourseDtos.CourseDto> trendingCourses,
            List<CourseDtos.CourseDto> recentlyViewed,
            List<InteractionDtos.WishlistItemDto> savedCourses,
            List<InteractionDtos.ProgressDto> learningProgress,
            RecommendationDtos.LearningPathResponseDto learningPath,
            long completedCount,
            long inProgressCount,
            long savedCount,
            List<Map<String, Object>> categoryDistribution,
            List<Map<String, Object>> skillDistribution,
            List<Map<String, Object>> activityTimeline
    ) {}
}
