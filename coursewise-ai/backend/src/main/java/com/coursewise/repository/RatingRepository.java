package com.coursewise.repository;

import com.coursewise.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByUserIdAndCourseId(Long userId, Long courseId);
    List<Rating> findByCourseId(Long courseId);
    List<Rating> findByUserId(Long userId);
}
