package com.coursewise.repository;

import com.coursewise.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long>, JpaSpecificationExecutor<Course> {
    List<Course> findTop10ByOrderByEnrollmentCountDesc();
    long countByCategoryId(Long categoryId);
}
