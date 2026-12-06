package com.coursewise.repository;

import com.coursewise.entity.LearningProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LearningProgressRepository extends JpaRepository<LearningProgress, Long> {
    List<LearningProgress> findByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<LearningProgress> findByUserIdAndCourseId(Long userId, Long courseId);
    long countByUserIdAndStatus(Long userId, String status);
}
