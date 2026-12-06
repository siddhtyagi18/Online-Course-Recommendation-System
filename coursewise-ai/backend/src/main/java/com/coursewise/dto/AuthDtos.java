package com.coursewise.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password,

            String educationLevel,
            List<String> currentSkills,
            List<String> interestedDomains,
            String careerGoal,
            String preferredDifficulty,
            String preferredDuration,
            String preferredLanguage
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record UserSummaryDto(
            Long id,
            String fullName,
            String email,
            String role,
            boolean onboardingCompleted
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            UserSummaryDto user
    ) {}
}
