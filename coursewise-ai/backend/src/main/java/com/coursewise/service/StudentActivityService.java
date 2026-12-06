package com.coursewise.service;

import com.coursewise.config.ResourceNotFoundException;
import com.coursewise.dto.AdminDtos.StudentDashboardDto;
import com.coursewise.dto.CourseDtos.CourseDto;
import com.coursewise.dto.InteractionDtos.*;
import com.coursewise.dto.ProfileDtos.ProfileDto;
import com.coursewise.dto.RecommendationDtos.*;
import com.coursewise.entity.*;
import com.coursewise.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.*;

@Service
public class StudentActivityService {

    private final UserProfileService profileService;
    private final CourseRepository courseRepository;
    private final WishlistRepository wishlistRepository;
    private final ReviewRepository reviewRepository;
    private final RatingRepository ratingRepository;
    private final LearningProgressRepository progressRepository;
    private final UserInteractionRepository interactionRepository;
    private final RecommendationService recommendationService;

    public StudentActivityService(
            UserProfileService profileService,
            CourseRepository courseRepository,
            WishlistRepository wishlistRepository,
            ReviewRepository reviewRepository,
            RatingRepository ratingRepository,
            LearningProgressRepository progressRepository,
            UserInteractionRepository interactionRepository,
            RecommendationService recommendationService) {
        this.profileService = profileService;
        this.courseRepository = courseRepository;
        this.wishlistRepository = wishlistRepository;
        this.reviewRepository = reviewRepository;
        this.ratingRepository = ratingRepository;
        this.progressRepository = progressRepository;
        this.interactionRepository = interactionRepository;
        this.recommendationService = recommendationService;
    }

    @Transactional
    public WishlistItemDto addToWishlist(String email, Long courseId) {
        User user = profileService.getUserByEmail(email);
        Course course = getCourseEntity(courseId);

        Wishlist item = wishlistRepository.findByUserIdAndCourseId(user.getId(), courseId)
                .orElseGet(() -> {
                    Wishlist w = new Wishlist();
                    w.setUser(user);
                    w.setCourse(course);
                    recordInteractionInternal(user, course, "SAVE", 2.5);
                    return wishlistRepository.save(w);
                });
        return new WishlistItemDto(item.getId(), CourseService.toDto(item.getCourse()), item.getCreatedAt());
    }

    public List<WishlistItemDto> getWishlist(String email) {
        User user = profileService.getUserByEmail(email);
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(w -> new WishlistItemDto(w.getId(), CourseService.toDto(w.getCourse()), w.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void removeFromWishlist(String email, Long courseId) {
        User user = profileService.getUserByEmail(email);
        wishlistRepository.deleteByUserIdAndCourseId(user.getId(), courseId);
    }

    @Transactional
    public ReviewDto submitReview(String email, ReviewRequest req) {
        User user = profileService.getUserByEmail(email);
        Course course = getCourseEntity(req.courseId());

        Rating rating = ratingRepository.findByUserIdAndCourseId(user.getId(), course.getId())
                .orElseGet(Rating::new);
        rating.setUser(user);
        rating.setCourse(course);
        rating.setScore(req.rating());
        ratingRepository.save(rating);

        Review review = reviewRepository.findByUserIdAndCourseId(user.getId(), course.getId())
                .orElseGet(Review::new);
        review.setUser(user);
        review.setCourse(course);
        review.setRating(req.rating());
        review.setComment(req.comment().trim());
        review = reviewRepository.save(review);

        recalculateCourseRating(course);
        if (req.rating().doubleValue() >= 4.0) {
            recordInteractionInternal(user, course, "LIKE", 2.0);
        }

        return toReviewDto(review);
    }

    public List<ReviewDto> getReviewsForCourse(Long courseId) {
        return reviewRepository.findByCourseIdOrderByCreatedAtDesc(courseId).stream()
                .map(StudentActivityService::toReviewDto)
                .toList();
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        Course course = review.getCourse();
        ratingRepository.findByUserIdAndCourseId(review.getUser().getId(), course.getId())
                .ifPresent(ratingRepository::delete);
        reviewRepository.delete(review);
        recalculateCourseRating(course);
    }

    @Transactional
    public ProgressDto updateProgress(String email, ProgressRequest req) {
        User user = profileService.getUserByEmail(email);
        Course course = getCourseEntity(req.courseId());

        String normalizedStatus = req.status().trim().toUpperCase();
        int pct = req.progressPercent() != null ? req.progressPercent()
                : ("COMPLETED".equals(normalizedStatus) ? 100 : 25);
        if ("COMPLETED".equals(normalizedStatus)) {
            pct = 100;
        }

        LearningProgress lp = progressRepository.findByUserIdAndCourseId(user.getId(), course.getId())
                .orElseGet(() -> {
                    LearningProgress created = new LearningProgress();
                    created.setUser(user);
                    created.setCourse(course);
                    course.setEnrollmentCount(course.getEnrollmentCount() + 1);
                    courseRepository.save(course);
                    return created;
                });

        lp.setStatus(normalizedStatus);
        lp.setProgressPercent(pct);
        if ("COMPLETED".equals(normalizedStatus) && lp.getCompletedAt() == null) {
            lp.setCompletedAt(Instant.now());
            recordInteractionInternal(user, course, "COMPLETE", 3.5);
        } else {
            recordInteractionInternal(user, course, "ENROLL", 3.0);
        }
        lp = progressRepository.save(lp);

        return toProgressDto(lp);
    }

    public List<ProgressDto> getProgress(String email) {
        User user = profileService.getUserByEmail(email);
        return progressRepository.findByUserIdOrderByUpdatedAtDesc(user.getId()).stream()
                .map(StudentActivityService::toProgressDto)
                .toList();
    }

    @Transactional
    public void recordInteraction(String email, Long courseId, String interactionType) {
        User user = profileService.getUserByEmail(email);
        Course course = getCourseEntity(courseId);
        String type = interactionType.trim().toUpperCase();
        double weight = switch (type) {
            case "COMPLETE" -> 3.5;
            case "ENROLL" -> 3.0;
            case "SAVE" -> 2.5;
            case "LIKE" -> 2.0;
            default -> 1.0;
        };
        recordInteractionInternal(user, course, type, weight);
    }

    public StudentDashboardDto buildStudentDashboard(String email) {
        User user = profileService.getUserByEmail(email);
        ProfileDto profile = profileService.getProfileByUserId(user.getId());

        RecommendationResponseDto recs = recommendationService.getRecommendationsForUser(
                user.getId(), null, null, 6, "hybrid", false);
        List<CourseDto> trending = courseRepository.findTop10ByOrderByEnrollmentCountDesc().stream()
                .limit(6)
                .map(CourseService::toDto)
                .toList();

        List<CourseDto> recentlyViewed = new ArrayList<>();
        Set<Long> seenSet = new LinkedHashSet<>();
        for (UserInteraction ui : interactionRepository.findTop10ByUserIdAndInteractionTypeOrderByCreatedAtDesc(user.getId(), "VIEW")) {
            if (seenSet.add(ui.getCourse().getId())) {
                courseRepository.findById(ui.getCourse().getId())
                        .ifPresent(c -> recentlyViewed.add(CourseService.toDto(c)));
            }
            if (recentlyViewed.size() >= 4) break;
        }

        List<WishlistItemDto> savedCourses = getWishlist(email);
        List<ProgressDto> progressList = getProgress(email);
        LearningPathResponseDto learningPath = recommendationService.getLearningPath(user.getId(), null);

        long completedCount = progressList.stream().filter(p -> "COMPLETED".equalsIgnoreCase(p.status())).count();
        long inProgressCount = progressList.stream().filter(p -> "IN_PROGRESS".equalsIgnoreCase(p.status())).count();

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (ProgressDto p : progressList) {
            categoryCounts.merge(p.course().category(), 1L, Long::sum);
        }
        for (WishlistItemDto w : savedCourses) {
            categoryCounts.merge(w.course().category(), 1L, Long::sum);
        }
        if (categoryCounts.isEmpty()) {
            for (RecommendationItemDto r : recs.recommendations()) {
                categoryCounts.merge(r.category(), 1L, Long::sum);
            }
        }
        List<Map<String, Object>> categoryDistribution = categoryCounts.entrySet().stream()
                .map(e -> Map.<String, Object>of("name", e.getKey(), "value", e.getValue()))
                .toList();

        Map<String, Long> skillCounts = new LinkedHashMap<>();
        for (String sk : profile.currentSkills()) {
            skillCounts.merge(sk, 2L, Long::sum);
        }
        for (ProgressDto p : progressList) {
            for (String sk : p.course().skills()) {
                skillCounts.merge(sk, "COMPLETED".equalsIgnoreCase(p.status()) ? 3L : 1L, Long::sum);
            }
        }
        List<Map<String, Object>> skillDistribution = skillCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(8)
                .map(e -> Map.<String, Object>of("skill", e.getKey(), "level", e.getValue() * 15))
                .toList();

        Map<String, Long> activityCounts = new LinkedHashMap<>();
        activityCounts.put("Views", interactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .filter(i -> "VIEW".equals(i.getInteractionType())).count());
        activityCounts.put("Saved", (long) savedCourses.size());
        activityCounts.put("In Progress", inProgressCount);
        activityCounts.put("Completed", completedCount);
        List<Map<String, Object>> activityTimeline = activityCounts.entrySet().stream()
                .map(e -> Map.<String, Object>of("stage", e.getKey(), "count", e.getValue()))
                .toList();

        return new StudentDashboardDto(
                profile,
                recs.recommendations(),
                recs.algorithmUsed(),
                trending,
                recentlyViewed,
                savedCourses,
                progressList,
                learningPath,
                completedCount,
                inProgressCount,
                savedCourses.size(),
                categoryDistribution,
                skillDistribution,
                activityTimeline
        );
    }

    private void recalculateCourseRating(Course course) {
        List<Rating> all = ratingRepository.findByCourseId(course.getId());
        if (all.isEmpty()) {
            return;
        }
        double avg = all.stream().mapToDouble(r -> r.getScore().doubleValue()).average().orElse(4.5);
        course.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        courseRepository.save(course);
    }

    private void recordInteractionInternal(User user, Course course, String type, double weight) {
        UserInteraction ui = new UserInteraction();
        ui.setUser(user);
        ui.setCourse(course);
        ui.setInteractionType(type);
        ui.setInteractionWeight(BigDecimal.valueOf(weight));
        interactionRepository.save(ui);
    }

    private Course getCourseEntity(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
    }

    public static ReviewDto toReviewDto(Review r) {
        return new ReviewDto(
                r.getId(),
                r.getCourse().getId(),
                r.getCourse().getTitle(),
                r.getUser().getId(),
                r.getUser().getFullName(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt()
        );
    }

    public static ProgressDto toProgressDto(LearningProgress lp) {
        return new ProgressDto(
                lp.getId(),
                CourseService.toDto(lp.getCourse()),
                lp.getStatus(),
                lp.getProgressPercent(),
                lp.getCompletedAt(),
                lp.getUpdatedAt()
        );
    }
}
