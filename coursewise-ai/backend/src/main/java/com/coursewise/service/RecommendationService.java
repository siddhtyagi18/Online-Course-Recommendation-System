package com.coursewise.service;

import com.coursewise.dto.ProfileDtos.ProfileDto;
import com.coursewise.dto.RecommendationDtos.*;
import com.coursewise.entity.*;
import com.coursewise.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.*;

@Service
public class RecommendationService {

    private final RestClient mlRestClient;
    private final CourseRepository courseRepository;
    private final UserInteractionRepository interactionRepository;
    private final RatingRepository ratingRepository;
    private final LearningProgressRepository progressRepository;
    private final RecommendationHistoryRepository historyRepository;
    private final UserProfileService profileService;
    private final UserRepository userRepository;
    private final double defaultContentWeight;
    private final double defaultCollaborativeWeight;

    public RecommendationService(
            RestClient mlRestClient,
            CourseRepository courseRepository,
            UserInteractionRepository interactionRepository,
            RatingRepository ratingRepository,
            LearningProgressRepository progressRepository,
            RecommendationHistoryRepository historyRepository,
            UserProfileService profileService,
            UserRepository userRepository,
            @Value("${app.ml-service.content-weight:0.60}") double defaultContentWeight,
            @Value("${app.ml-service.collaborative-weight:0.40}") double defaultCollaborativeWeight) {
        this.mlRestClient = mlRestClient;
        this.courseRepository = courseRepository;
        this.interactionRepository = interactionRepository;
        this.ratingRepository = ratingRepository;
        this.progressRepository = progressRepository;
        this.historyRepository = historyRepository;
        this.profileService = profileService;
        this.userRepository = userRepository;
        this.defaultContentWeight = defaultContentWeight;
        this.defaultCollaborativeWeight = defaultCollaborativeWeight;
    }

    @Transactional
    public RecommendationResponseDto getRecommendationsForUser(
            Long userId,
            Double contentWeight,
            Double collaborativeWeight,
            Integer topK,
            String mode,
            boolean persistHistory) {

        ProfileDto profile = profileService.getProfileByUserId(userId);
        List<Course> allCourses = courseRepository.findAll();
        List<Long> completedIds = progressRepository.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()))
                .map(p -> p.getCourse().getId())
                .toList();

        double wc = contentWeight != null ? contentWeight : defaultContentWeight;
        double wcf = collaborativeWeight != null ? collaborativeWeight : defaultCollaborativeWeight;
        int limit = topK != null && topK > 0 ? topK : 10;
        String effectiveMode = (mode != null && !mode.isBlank()) ? mode : "hybrid";

        RecommendationResponseDto response = callMlRecommend(
                profile, allCourses, completedIds, wc, wcf, limit, effectiveMode);

        if (persistHistory && !response.recommendations().isEmpty()) {
            User user = userRepository.findById(userId).orElse(null);
            if (user != null) {
                Map<Long, Course> byId = new HashMap<>();
                for (Course c : allCourses) {
                    byId.put(c.getId(), c);
                }
                for (RecommendationItemDto item : response.recommendations()) {
                    Course course = byId.get(item.courseId());
                    if (course == null) continue;
                    RecommendationHistory hist = new RecommendationHistory();
                    hist.setUser(user);
                    hist.setCourse(course);
                    hist.setContentScore(BigDecimal.valueOf(item.contentScore() != null ? item.contentScore() : 0.0));
                    hist.setCollaborativeScore(BigDecimal.valueOf(item.collaborativeScore() != null ? item.collaborativeScore() : 0.0));
                    hist.setHybridScore(BigDecimal.valueOf(item.recommendationScore() != null ? item.recommendationScore() : 0.0));
                    hist.setAlgorithmUsed(response.algorithmUsed());
                    hist.setReason(item.reason());
                    historyRepository.save(hist);
                }
            }
        }
        return response;
    }

    public LearningPathResponseDto getLearningPath(Long userId, String careerGoalOverride) {
        ProfileDto profile = profileService.getProfileByUserId(userId);
        String goal = (careerGoalOverride != null && !careerGoalOverride.isBlank())
                ? careerGoalOverride : (profile.careerGoal() != null ? profile.careerGoal() : "Data Analyst");

        List<Long> completedIds = progressRepository.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()))
                .map(p -> p.getCourse().getId())
                .toList();

        List<Course> allCourses = courseRepository.findAll();
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("career_goal", goal);
        payload.put("current_skills", profile.currentSkills());
        payload.put("completed_course_ids", completedIds);
        payload.put("courses", toMlCoursePayloads(allCourses));

        try {
            Map<String, Object> raw = mlRestClient.post()
                    .uri("/ml/learning-path")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (raw != null) {
                return mapLearningPath(raw);
            }
        } catch (Exception ignored) {
            // Fall back to local roadmap builder if ML service is offline.
        }
        return fallbackLearningPath(goal, allCourses, completedIds);
    }

    public Map<String, Object> getMlEvaluationMetrics() {
        try {
            Map<String, Object> res = mlRestClient.get()
                    .uri("/ml/evaluate?k=5")
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (res != null) {
                return res;
            }
        } catch (Exception ignored) {
        }
        return Map.of(
                "status", "ML service unavailable",
                "k", 5,
                "models", List.of()
        );
    }

    private RecommendationResponseDto callMlRecommend(
            ProfileDto profile,
            List<Course> courses,
            List<Long> excludeIds,
            double wc,
            double wcf,
            int topK,
            String mode) {

        Map<String, Object> profileMap = new LinkedHashMap<>();
        profileMap.put("user_id", profile.userId());
        profileMap.put("education_level", nvl(profile.educationLevel()));
        profileMap.put("interested_domains", profile.interestedDomains());
        profileMap.put("current_skills", profile.currentSkills());
        profileMap.put("career_goal", nvl(profile.careerGoal()));
        profileMap.put("preferred_difficulty", nvl(profile.preferredDifficulty(), "Any"));
        profileMap.put("preferred_duration", nvl(profile.preferredDuration()));
        profileMap.put("preferred_language", nvl(profile.preferredLanguage(), "English"));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("profile", profileMap);
        payload.put("courses", toMlCoursePayloads(courses));
        payload.put("interactions", toMlInteractionPayloads());
        payload.put("exclude_course_ids", excludeIds);
        payload.put("top_k", topK);
        payload.put("content_weight", wc);
        payload.put("collaborative_weight", wcf);
        payload.put("mode", mode);

        try {
            Map<String, Object> raw = mlRestClient.post()
                    .uri("/ml/recommend")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (raw != null) {
                return mapRecommendationResponse(raw);
            }
        } catch (Exception ignored) {
            // Fall back to deterministic Java content matching if ML service is unreachable.
        }
        return fallbackRecommendations(profile, courses, excludeIds, topK);
    }

    private List<Map<String, Object>> toMlCoursePayloads(List<Course> courses) {
        List<Map<String, Object>> list = new ArrayList<>(courses.size());
        for (Course c : courses) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("title", c.getTitle());
            m.put("description", c.getDescription());
            m.put("instructor", c.getInstructor());
            m.put("platform", c.getPlatform());
            m.put("category", c.getCategory().getName());
            m.put("difficulty", c.getDifficulty());
            m.put("duration_hours", c.getDurationHours());
            m.put("price", c.getPrice().doubleValue());
            m.put("rating", c.getRating().doubleValue());
            m.put("enrollment_count", c.getEnrollmentCount());
            m.put("language", c.getLanguage());
            m.put("thumbnail_url", c.getThumbnailUrl());
            m.put("skills", c.getSkills().stream().map(Skill::getName).toList());
            m.put("tags", UserProfileService.splitComma(c.getTags()));
            list.add(m);
        }
        return list;
    }

    private List<Map<String, Object>> toMlInteractionPayloads() {
        Map<String, Double> ratingLookup = new HashMap<>();
        for (Rating r : ratingRepository.findAll()) {
            ratingLookup.put(r.getUser().getId() + ":" + r.getCourse().getId(), r.getScore().doubleValue());
        }
        List<Map<String, Object>> list = new ArrayList<>();
        for (UserInteraction ui : interactionRepository.findAll()) {
            Map<String, Object> m = new LinkedHashMap<>();
            Long uid = ui.getUser().getId();
            Long cid = ui.getCourse().getId();
            m.put("user_id", uid);
            m.put("course_id", cid);
            m.put("action", ui.getInteractionType());
            Double rating = ratingLookup.get(uid + ":" + cid);
            if (rating != null) {
                m.put("rating", rating);
            }
            list.add(m);
        }
        return list;
    }

    @SuppressWarnings("unchecked")
    private RecommendationResponseDto mapRecommendationResponse(Map<String, Object> raw) {
        String algo = String.valueOf(raw.getOrDefault("algorithm_used", "HYBRID"));
        boolean coldStart = Boolean.TRUE.equals(raw.get("cold_start"));
        Map<String, Double> weights = new LinkedHashMap<>();
        Object rawWeights = raw.get("weights");
        if (rawWeights instanceof Map<?, ?> wMap) {
            wMap.forEach((k, v) -> weights.put(String.valueOf(k), toDouble(v)));
        }
        List<RecommendationItemDto> items = new ArrayList<>();
        Object rawRecs = raw.get("recommendations");
        if (rawRecs instanceof List<?> list) {
            for (Object obj : list) {
                if (obj instanceof Map<?, ?> m) {
                    items.add(new RecommendationItemDto(
                            toLong(m.get("course_id")),
                            str(m.get("title")),
                            str(m.get("platform")),
                            str(m.get("category")),
                            str(m.get("difficulty")),
                            toInt(m.get("duration_hours")),
                            toDouble(m.get("rating")),
                            toDouble(m.get("price")),
                            str(m.get("language")),
                            str(m.get("thumbnail_url")),
                            toStringList(m.get("skills")),
                            toDouble(m.get("content_score")),
                            toDouble(m.get("collaborative_score")),
                            toDouble(m.get("recommendation_score")),
                            str(m.get("reason"))
                    ));
                }
            }
        }
        return new RecommendationResponseDto(algo, coldStart, weights, items);
    }

    private LearningPathResponseDto mapLearningPath(Map<String, Object> raw) {
        List<LearningPathStepDto> steps = new ArrayList<>();
        Object rawSteps = raw.get("steps");
        if (rawSteps instanceof List<?> list) {
            for (Object obj : list) {
                if (obj instanceof Map<?, ?> m) {
                    List<LearningPathCourseDto> courses = new ArrayList<>();
                    if (m.get("courses") instanceof List<?> cList) {
                        for (Object cObj : cList) {
                            if (cObj instanceof Map<?, ?> cm) {
                                courses.add(new LearningPathCourseDto(
                                        toLong(cm.get("course_id")),
                                        str(cm.get("title")),
                                        str(cm.get("platform")),
                                        str(cm.get("difficulty")),
                                        toInt(cm.get("duration_hours")),
                                        toDouble(cm.get("rating")),
                                        toStringList(cm.get("skills"))
                                ));
                            }
                        }
                    }
                    steps.add(new LearningPathStepDto(
                            toInt(m.get("step")),
                            str(m.get("topic")),
                            toStringList(m.get("target_skills")),
                            toInt(m.get("estimated_hours")),
                            str(m.get("status")),
                            courses
                    ));
                }
            }
        }
        return new LearningPathResponseDto(
                str(raw.get("career_goal")),
                toInt(raw.get("total_steps")),
                toInt(raw.get("estimated_total_hours")),
                steps
        );
    }

    private RecommendationResponseDto fallbackRecommendations(
            ProfileDto profile, List<Course> courses, List<Long> excludeIds, int topK) {
        Set<Long> excluded = new HashSet<>(excludeIds);
        List<String> domains = profile.interestedDomains().stream().map(String::toLowerCase).toList();
        List<String> userSkills = profile.currentSkills().stream().map(String::toLowerCase).toList();
        String goal = nvl(profile.careerGoal()).toLowerCase();

        record Scored(Course course, double score) {}
        List<Scored> scored = new ArrayList<>();
        for (Course c : courses) {
            if (excluded.contains(c.getId())) continue;
            double s = c.getRating().doubleValue() / 5.0 * 0.35;
            String catLower = c.getCategory().getName().toLowerCase();
            if (domains.stream().anyMatch(catLower::contains)) s += 0.35;
            if (!goal.isEmpty() && (c.getTitle().toLowerCase().contains(goal) || catLower.contains(goal))) s += 0.15;
            long skillMatch = c.getSkills().stream()
                    .filter(sk -> userSkills.contains(sk.getName().toLowerCase())).count();
            s += Math.min(0.15, skillMatch * 0.05);
            scored.add(new Scored(c, Math.min(1.0, s)));
        }
        scored.sort(Comparator.comparingDouble(Scored::score).reversed());

        List<RecommendationItemDto> items = scored.stream().limit(topK).map(sc -> {
            Course c = sc.course();
            double val = Math.round(sc.score() * 10000.0) / 10000.0;
            String reason = "Recommended because it aligns with " + c.getCategory().getName()
                    + (!goal.isEmpty() ? " and supports your goal to become a " + profile.careerGoal() : "") + ".";
            return new RecommendationItemDto(
                    c.getId(), c.getTitle(), c.getPlatform(), c.getCategory().getName(),
                    c.getDifficulty(), c.getDurationHours(), c.getRating().doubleValue(),
                    c.getPrice().doubleValue(), c.getLanguage(), c.getThumbnailUrl(),
                    c.getSkills().stream().map(Skill::getName).toList(),
                    val, 0.0, val, reason);
        }).toList();

        return new RecommendationResponseDto(
                "JAVA_CONTENT_FALLBACK", true, Map.of("content", 1.0, "collaborative", 0.0), items);
    }

    private LearningPathResponseDto fallbackLearningPath(String goal, List<Course> courses, List<Long> completedIds) {
        Set<Long> completed = new HashSet<>(completedIds);
        List<Course> sorted = courses.stream()
                .sorted(Comparator.comparing(Course::getRating).reversed())
                .limit(5)
                .toList();
        List<LearningPathStepDto> steps = new ArrayList<>();
        int totalHours = 0;
        for (int i = 0; i < sorted.size(); i++) {
            Course c = sorted.get(i);
            totalHours += c.getDurationHours();
            List<String> skills = c.getSkills().stream().map(Skill::getName).toList();
            steps.add(new LearningPathStepDto(
                    i + 1,
                    c.getTitle(),
                    skills,
                    c.getDurationHours(),
                    completed.contains(c.getId()) ? "COMPLETED" : "RECOMMENDED",
                    List.of(new LearningPathCourseDto(
                            c.getId(), c.getTitle(), c.getPlatform(), c.getDifficulty(),
                            c.getDurationHours(), c.getRating().doubleValue(), skills))
            ));
        }
        return new LearningPathResponseDto(goal, steps.size(), totalHours, steps);
    }

    private static String nvl(String val) { return val == null ? "" : val; }
    private static String nvl(String val, String def) { return (val == null || val.isBlank()) ? def : val; }
    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
    private static Long toLong(Object o) { return o instanceof Number n ? n.longValue() : 0L; }
    private static Integer toInt(Object o) { return o instanceof Number n ? n.intValue() : 0; }
    private static Double toDouble(Object o) { return o instanceof Number n ? n.doubleValue() : 0.0; }
    private static List<String> toStringList(Object o) {
        if (o instanceof List<?> l) return l.stream().map(String::valueOf).toList();
        return List.of();
    }
}
