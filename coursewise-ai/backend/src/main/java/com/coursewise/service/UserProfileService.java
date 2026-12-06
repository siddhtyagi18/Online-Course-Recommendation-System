package com.coursewise.service;

import com.coursewise.config.ResourceNotFoundException;
import com.coursewise.dto.ProfileDtos.*;
import com.coursewise.entity.Skill;
import com.coursewise.entity.User;
import com.coursewise.entity.UserProfile;
import com.coursewise.entity.UserSkill;
import com.coursewise.repository.UserProfileRepository;
import com.coursewise.repository.UserRepository;
import com.coursewise.repository.UserSkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserSkillRepository userSkillRepository;
    private final AuthService authService;

    public UserProfileService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            UserSkillRepository userSkillRepository,
            AuthService authService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.userSkillRepository = userSkillRepository;
        this.authService = authService;
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public ProfileDto getProfile(String email) {
        User user = getUserByEmail(email);
        return getProfileByUserId(user.getId());
    }

    public ProfileDto getProfileByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserProfile p = new UserProfile();
                    p.setUser(user);
                    p.setPreferredDifficulty("Any");
                    p.setPreferredLanguage("English");
                    return p;
                });
        List<String> skills = userSkillRepository.findByUserId(userId).stream()
                .map(UserSkill::getSkill)
                .map(Skill::getName)
                .toList();

        return new ProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                profile.getEducationLevel(),
                skills,
                splitComma(profile.getInterestedDomains()),
                profile.getCareerGoal(),
                profile.getPreferredDifficulty(),
                profile.getPreferredDuration(),
                profile.getPreferredLanguage(),
                profile.getBio(),
                profile.isOnboardingCompleted()
        );
    }

    @Transactional
    public ProfileDto updateProfile(String email, UpdateProfileRequest req) {
        User user = getUserByEmail(email);
        user.setFullName(req.fullName().trim());
        userRepository.save(user);

        UserProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    UserProfile p = new UserProfile();
                    p.setUser(user);
                    return p;
                });

        profile.setEducationLevel(req.educationLevel());
        profile.setInterestedDomains(AuthService.joinComma(req.interestedDomains()));
        profile.setCareerGoal(req.careerGoal());
        if (req.preferredDifficulty() != null && !req.preferredDifficulty().isBlank()) {
            profile.setPreferredDifficulty(req.preferredDifficulty());
        }
        profile.setPreferredDuration(req.preferredDuration());
        if (req.preferredLanguage() != null && !req.preferredLanguage().isBlank()) {
            profile.setPreferredLanguage(req.preferredLanguage());
        }
        profile.setBio(req.bio());
        profile.setOnboardingCompleted(req.onboardingCompleted() == null || req.onboardingCompleted());
        profileRepository.save(profile);

        if (req.currentSkills() != null) {
            authService.syncUserSkills(user, req.currentSkills());
        }

        return getProfileByUserId(user.getId());
    }

    public static List<String> splitComma(String value) {
        if (value == null || value.isBlank()) {
            return List.of();
        }
        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
