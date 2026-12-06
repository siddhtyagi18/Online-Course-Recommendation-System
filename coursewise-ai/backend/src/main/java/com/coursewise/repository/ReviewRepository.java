package com.coursewise.repository;

import com.coursewise.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCourseIdOrderByCreatedAtDesc(Long courseId);
    List<Review> findAllByOrderByCreatedAtDesc();
    Optional<Review> findByUserIdAndCourseId(Long userId, Long courseId);
}
