package com.coursewise.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class ProfileDtos {

    public record ProfileDto(
            Long userId,
            String fullName,
            String email,
            String role,
            String educationLevel,
            List<String> currentSkills,
            List<String> interestedDomains,
            String careerGoal,
            String preferredDifficulty,
            String preferredDuration,
            String preferredLanguage,
            String bio,
            boolean onboardingCompleted
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required")
            String fullName,
            String educationLevel,
            List<String> currentSkills,
            List<String> interestedDomains,
            String careerGoal,
            String preferredDifficulty,
            String preferredDuration,
            String preferredLanguage,
            String bio,
            Boolean onboardingCompleted
    ) {}
}
