package com.coursewise.controller;

import com.coursewise.dto.CourseDtos.*;
import com.coursewise.service.CourseService;
import com.coursewise.service.StudentActivityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class CourseController {

    private final CourseService courseService;
    private final StudentActivityService activityService;

    public CourseController(CourseService courseService, StudentActivityService activityService) {
        this.courseService = courseService;
        this.activityService = activityService;
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto>> getCourses(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String priceType,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer maxDuration,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String language,
            @RequestParam(required = false, defaultValue = "most_popular") String sort) {
        return ResponseEntity.ok(courseService.searchCourses(
                q, category, skill, difficulty, priceType, maxPrice, maxDuration, minRating, platform, language, sort));
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<CourseDto> getCourse(@PathVariable Long id, Authentication auth) {
        CourseDto dto = courseService.getCourse(id);
        if (auth != null && auth.isAuthenticated()) {
            activityService.recordInteraction(auth.getName(), id, "VIEW");
        }
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseDto> createCourse(@Valid @RequestBody CourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createCourse(request));
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<CourseDto> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(courseService.updateCourse(id, request));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> getCategories() {
        return ResponseEntity.ok(courseService.listCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createCategory(request));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        courseService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
