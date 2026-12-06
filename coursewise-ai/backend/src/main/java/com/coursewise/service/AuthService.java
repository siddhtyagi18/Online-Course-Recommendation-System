package com.coursewise.service;

import com.coursewise.config.BadRequestException;
import com.coursewise.config.ResourceNotFoundException;
import com.coursewise.dto.AuthDtos.*;
import com.coursewise.entity.*;
import com.coursewise.repository.*;
import com.coursewise.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final SkillRepository skillRepository;
    private final UserSkillRepository userSkillRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            SkillRepository skillRepository,
            UserSkillRepository userSkillRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.skillRepository = skillRepository;
        this.userSkillRepository = userSkillRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new BadRequestException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.STUDENT);
        user = userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setEducationLevel(req.educationLevel());
        profile.setInterestedDomains(joinComma(req.interestedDomains()));
        profile.setCareerGoal(req.careerGoal());
        profile.setPreferredDifficulty(
                req.preferredDifficulty() != null && !req.preferredDifficulty().isBlank()
                        ? req.preferredDifficulty() : "Beginner");
        profile.setPreferredDuration(req.preferredDuration());
        profile.setPreferredLanguage(
                req.preferredLanguage() != null && !req.preferredLanguage().isBlank()
                        ? req.preferredLanguage() : "English");
        profile.setOnboardingCompleted(false);
        profileRepository.save(profile);

        syncUserSkills(user, req.currentSkills());

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, "Bearer", new UserSummaryDto(
                user.getId(), user.getFullName(), user.getEmail(), user.getRole().name(), false));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        boolean onboarded = profileRepository.findByUserId(user.getId())
                .map(UserProfile::isOnboardingCompleted)
                .orElse(user.getRole() == Role.ADMIN);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, "Bearer", new UserSummaryDto(
                user.getId(), user.getFullName(), user.getEmail(), user.getRole().name(), onboarded));
    }

    public UserSummaryDto getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        boolean onboarded = profileRepository.findByUserId(user.getId())
                .map(UserProfile::isOnboardingCompleted)
                .orElse(user.getRole() == Role.ADMIN);
        return new UserSummaryDto(
                user.getId(), user.getFullName(), user.getEmail(), user.getRole().name(), onboarded);
    }

    public void syncUserSkills(User user, List<String> skillNames) {
        if (skillNames == null) {
            return;
        }
        userSkillRepository.deleteByUserId(user.getId());
        for (String rawName : skillNames) {
            if (rawName == null || rawName.isBlank()) {
                continue;
            }
            String trimmed = rawName.trim();
            Skill skill = skillRepository.findByNameIgnoreCase(trimmed)
                    .orElseGet(() -> {
                        Skill created = new Skill();
                        created.setName(trimmed);
                        created.setDomain("General");
                        return skillRepository.save(created);
                    });
            UserSkill us = new UserSkill();
            us.setUser(user);
            us.setSkill(skill);
            us.setProficiencyLevel("Intermediate");
            userSkillRepository.save(us);
        }
    }

    public static String joinComma(List<String> items) {
        if (items == null || items.isEmpty()) {
            return "";
        }
        return items.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(String::trim)
                .reduce((a, b) -> a + ", " + b)
                .orElse("");
    }
}
