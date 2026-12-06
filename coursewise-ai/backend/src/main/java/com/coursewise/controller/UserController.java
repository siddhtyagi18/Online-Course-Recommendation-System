package com.coursewise.controller;

import com.coursewise.dto.AdminDtos.StudentDashboardDto;
import com.coursewise.dto.ProfileDtos.*;
import com.coursewise.service.StudentActivityService;
import com.coursewise.service.UserProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserProfileService profileService;
    private final StudentActivityService activityService;

    public UserController(UserProfileService profileService, StudentActivityService activityService) {
        this.profileService = profileService;
        this.activityService = activityService;
    }

    @GetMapping("/users/profile")
    public ResponseEntity<ProfileDto> getProfile(Authentication auth) {
        return ResponseEntity.ok(profileService.getProfile(auth.getName()));
    }

    @PutMapping("/users/profile")
    public ResponseEntity<ProfileDto> updateProfile(
            Authentication auth,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(profileService.updateProfile(auth.getName(), request));
    }

    @GetMapping("/dashboard/student")
    public ResponseEntity<StudentDashboardDto> getStudentDashboard(Authentication auth) {
        return ResponseEntity.ok(activityService.buildStudentDashboard(auth.getName()));
    }
}
