package com.coursewise.repository;

import com.coursewise.entity.RecommendationHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecommendationHistoryRepository extends JpaRepository<RecommendationHistory, Long> {
    List<RecommendationHistory> findTop20ByUserIdOrderByRecommendedAtDesc(Long userId);
}
