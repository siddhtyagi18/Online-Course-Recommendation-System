package com.coursewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "recommendation_history")
public class RecommendationHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(name = "content_score", nullable = false, precision = 5, scale = 4)
    private BigDecimal contentScore = BigDecimal.ZERO;

    @Column(name = "collaborative_score", nullable = false, precision = 5, scale = 4)
    private BigDecimal collaborativeScore = BigDecimal.ZERO;

    @Column(name = "hybrid_score", nullable = false, precision = 5, scale = 4)
    private BigDecimal hybridScore = BigDecimal.ZERO;

    @Column(name = "algorithm_used", nullable = false, length = 40)
    private String algorithmUsed;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(name = "recommended_at", nullable = false, updatable = false)
    private Instant recommendedAt;

    @PrePersist
    protected void onCreate() {
        this.recommendedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public BigDecimal getContentScore() { return contentScore; }
    public void setContentScore(BigDecimal contentScore) { this.contentScore = contentScore; }
    public BigDecimal getCollaborativeScore() { return collaborativeScore; }
    public void setCollaborativeScore(BigDecimal collaborativeScore) { this.collaborativeScore = collaborativeScore; }
    public BigDecimal getHybridScore() { return hybridScore; }
    public void setHybridScore(BigDecimal hybridScore) { this.hybridScore = hybridScore; }
    public String getAlgorithmUsed() { return algorithmUsed; }
    public void setAlgorithmUsed(String algorithmUsed) { this.algorithmUsed = algorithmUsed; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Instant getRecommendedAt() { return recommendedAt; }
}
