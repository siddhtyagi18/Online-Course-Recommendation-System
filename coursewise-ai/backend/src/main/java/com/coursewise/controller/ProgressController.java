package com.coursewise.controller;

import com.coursewise.dto.InteractionDtos.*;
import com.coursewise.service.StudentActivityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ProgressController {

    private final StudentActivityService activityService;

    public ProgressController(StudentActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping("/progress")
    public ResponseEntity<ProgressDto> updateProgress(
            Authentication auth,
            @Valid @RequestBody ProgressRequest request) {
        return ResponseEntity.ok(activityService.updateProgress(auth.getName(), request));
    }

    @GetMapping("/progress")
    public ResponseEntity<List<ProgressDto>> getProgress(Authentication auth) {
        return ResponseEntity.ok(activityService.getProgress(auth.getName()));
    }

    @PostMapping("/interactions")
    public ResponseEntity<Void> recordInteraction(
            Authentication auth,
            @Valid @RequestBody InteractionRequest request) {
        activityService.recordInteraction(auth.getName(), request.courseId(), request.interactionType());
        return ResponseEntity.noContent().build();
    }
}
