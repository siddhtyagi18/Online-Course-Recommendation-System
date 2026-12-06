package com.coursewise.service;

import com.coursewise.dto.AdminDtos.*;
import com.coursewise.dto.CourseDtos.CourseDto;
import com.coursewise.dto.InteractionDtos.ReviewDto;
import com.coursewise.entity.*;
import com.coursewise.repository.*;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final WishlistRepository wishlistRepository;
    private final LearningProgressRepository progressRepository;
    private final RecommendationHistoryRepository historyRepository;
    private final RecommendationService recommendationService;

    public AdminService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            CourseRepository courseRepository,
            CategoryRepository categoryRepository,
            ReviewRepository reviewRepository,
            WishlistRepository wishlistRepository,
            LearningProgressRepository progressRepository,
            RecommendationHistoryRepository historyRepository,
            RecommendationService recommendationService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
        this.wishlistRepository = wishlistRepository;
        this.progressRepository = progressRepository;
        this.historyRepository = historyRepository;
        this.recommendationService = recommendationService;
    }

    public AdminDashboardDto getDashboard() {
        List<CourseDto> popular = courseRepository.findTop10ByOrderByEnrollmentCountDesc().stream()
                .limit(6)
                .map(CourseService::toDto)
                .toList();
        List<ReviewDto> recentReviews = reviewRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(8)
                .map(StudentActivityService::toReviewDto)
                .toList();

        return new AdminDashboardDto(
                userRepository.count(),
                userRepository.countByRole(Role.STUDENT),
                courseRepository.count(),
                categoryRepository.count(),
                reviewRepository.count(),
                historyRepository.count(),
                popular,
                recentReviews
        );
    }

    public List<AdminUserSummaryDto> getRegisteredStudents() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.STUDENT).stream()
                .map(u -> {
                    UserProfile profile = profileRepository.findByUserId(u.getId()).orElse(null);
                    long completed = progressRepository.countByUserIdAndStatus(u.getId(), "COMPLETED");
                    long saved = wishlistRepository.countByUserId(u.getId());
                    return new AdminUserSummaryDto(
                            u.getId(),
                            u.getFullName(),
                            u.getEmail(),
                            u.getRole().name(),
                            profile != null ? profile.getCareerGoal() : null,
                            profile != null ? profile.getInterestedDomains() : null,
                            completed,
                            saved,
                            profile != null && profile.isOnboardingCompleted()
                    );
                })
                .toList();
    }

    public Map<String, Object> getStatistics() {
        List<Map<String, Object>> categoryStats = categoryRepository.findAll().stream()
                .map(cat -> Map.<String, Object>of(
                        "category", cat.getName(),
                        "courses", courseRepository.countByCategoryId(cat.getId())))
                .toList();

        Map<String, Long> algoCounts = new LinkedHashMap<>();
        for (RecommendationHistory rh : historyRepository.findAll()) {
            algoCounts.merge(rh.getAlgorithmUsed(), 1L, Long::sum);
        }
        List<Map<String, Object>> recommendationStats = algoCounts.entrySet().stream()
                .map(e -> Map.<String, Object>of("algorithm", e.getKey(), "count", e.getValue()))
                .toList();

        List<CourseDto> topCourses = courseRepository.findTop10ByOrderByEnrollmentCountDesc().stream()
                .limit(5)
                .map(CourseService::toDto)
                .toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("categoryDistribution", categoryStats);
        result.put("recommendationStats", recommendationStats);
        result.put("popularCourses", topCourses);
        result.put("mlEvaluation", recommendationService.getMlEvaluationMetrics());
        return result;
    }

    public List<ReviewDto> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(StudentActivityService::toReviewDto)
                .toList();
    }
}
