package com.coursewise.controller;

import com.coursewise.config.BadRequestException;
import com.coursewise.dto.RecommendationDtos.*;
import com.coursewise.entity.Role;
import com.coursewise.entity.User;
import com.coursewise.service.RecommendationService;
import com.coursewise.service.UserProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class RecommendationController {

    private final RecommendationService recommendationService;
    private final UserProfileService profileService;

    public RecommendationController(
            RecommendationService recommendationService,
            UserProfileService profileService) {
        this.recommendationService = recommendationService;
        this.profileService = profileService;
    }

    @GetMapping("/recommendations")
    public ResponseEntity<RecommendationResponseDto> getMyRecommendations(
            Authentication auth,
            @RequestParam(required = false) Integer topK,
            @RequestParam(required = false) String mode) {
        User user = profileService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(recommendationService.getRecommendationsForUser(
                user.getId(), null, null, topK, mode, true));
    }

    @GetMapping("/recommendations/{userId}")
    public ResponseEntity<RecommendationResponseDto> getRecommendationsByUserId(
            @PathVariable Long userId,
            Authentication auth,
            @RequestParam(required = false) Integer topK,
            @RequestParam(required = false) String mode) {
        User current = profileService.getUserByEmail(auth.getName());
        if (current.getRole() != Role.ADMIN && !current.getId().equals(userId)) {
            throw new BadRequestException("Cannot view another student's recommendations");
        }
        return ResponseEntity.ok(recommendationService.getRecommendationsForUser(
                userId, null, null, topK, mode, false));
    }

    @PostMapping("/recommendations/refresh")
    public ResponseEntity<RecommendationResponseDto> refreshRecommendations(
            Authentication auth,
            @RequestBody(required = false) RefreshRequest request) {
        User user = profileService.getUserByEmail(auth.getName());
        RefreshRequest req = request != null ? request : new RefreshRequest(null, null, 10, "hybrid");
        return ResponseEntity.ok(recommendationService.getRecommendationsForUser(
                user.getId(), req.contentWeight(), req.collaborativeWeight(), req.topK(), req.mode(), true));
    }

    @GetMapping("/learning-path")
    public ResponseEntity<LearningPathResponseDto> getLearningPath(
            Authentication auth,
            @RequestParam(required = false) String careerGoal) {
        User user = profileService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(recommendationService.getLearningPath(user.getId(), careerGoal));
    }
}
