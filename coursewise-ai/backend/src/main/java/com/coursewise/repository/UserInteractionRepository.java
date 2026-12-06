package com.coursewise.repository;

import com.coursewise.entity.UserInteraction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserInteractionRepository extends JpaRepository<UserInteraction, Long> {
    List<UserInteraction> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<UserInteraction> findTop10ByUserIdAndInteractionTypeOrderByCreatedAtDesc(Long userId, String interactionType);
}
