package com.coursewise.controller;

import com.coursewise.dto.InteractionDtos.ReviewDto;
import com.coursewise.dto.InteractionDtos.ReviewRequest;
import com.coursewise.service.StudentActivityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final StudentActivityService activityService;

    public ReviewController(StudentActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping
    public ResponseEntity<ReviewDto> submitReview(
            Authentication auth,
            @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(activityService.submitReview(auth.getName(), request));
    }

    @GetMapping("/{courseId}")
    public ResponseEntity<List<ReviewDto>> getReviews(@PathVariable Long courseId) {
        return ResponseEntity.ok(activityService.getReviewsForCourse(courseId));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId) {
        activityService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }
}
