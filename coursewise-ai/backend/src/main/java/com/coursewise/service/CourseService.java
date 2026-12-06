package com.coursewise.service;

import com.coursewise.config.BadRequestException;
import com.coursewise.config.ResourceNotFoundException;
import com.coursewise.dto.CourseDtos.*;
import com.coursewise.entity.Category;
import com.coursewise.entity.Course;
import com.coursewise.entity.Skill;
import com.coursewise.repository.CategoryRepository;
import com.coursewise.repository.CourseRepository;
import com.coursewise.repository.SkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final SkillRepository skillRepository;

    public CourseService(
            CourseRepository courseRepository,
            CategoryRepository categoryRepository,
            SkillRepository skillRepository) {
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.skillRepository = skillRepository;
    }

    public List<CourseDto> searchCourses(
            String q,
            String category,
            String skill,
            String difficulty,
            String priceType,
            BigDecimal maxPrice,
            Integer maxDuration,
            BigDecimal minRating,
            String platform,
            String language,
            String sort) {

        String query = q != null ? q.trim().toLowerCase() : "";

        List<Course> filtered = courseRepository.findAll().stream()
                .filter(c -> matchesQuery(c, query))
                .filter(c -> blankOrEquals(category, c.getCategory().getName()))
                .filter(c -> blankOrEquals(difficulty, c.getDifficulty()))
                .filter(c -> blankOrEquals(platform, c.getPlatform()))
                .filter(c -> blankOrEquals(language, c.getLanguage()))
                .filter(c -> matchesSkill(c, skill))
                .filter(c -> matchesPrice(c, priceType, maxPrice))
                .filter(c -> maxDuration == null || c.getDurationHours() <= maxDuration)
                .filter(c -> minRating == null || c.getRating().compareTo(minRating) >= 0)
                .toList();

        List<Course> mutable = new ArrayList<>(filtered);
        String sortKey = sort != null ? sort.trim().toLowerCase() : "most_popular";
        switch (sortKey) {
            case "highest_rated" -> mutable.sort(Comparator.comparing(Course::getRating).reversed());
            case "newest" -> mutable.sort(Comparator.comparing(Course::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())));
            case "most_relevant" -> mutable.sort(Comparator.comparingDouble((Course c) -> relevanceScore(c, query)).reversed());
            default -> mutable.sort(Comparator.comparing(Course::getEnrollmentCount).reversed());
        }

        return mutable.stream().map(CourseService::toDto).toList();
    }

    public CourseDto getCourse(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        return toDto(course);
    }

    @Transactional
    public CourseDto createCourse(CourseRequest req) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        Course course = new Course();
        applyRequest(course, req, category);
        return toDto(courseRepository.save(course));
    }

    @Transactional
    public CourseDto updateCourse(Long id, CourseRequest req) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        applyRequest(course, req, category);
        return toDto(courseRepository.save(course));
    }

    @Transactional
    public void deleteCourse(Long id) {
        if (!courseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Course not found: " + id);
        }
        courseRepository.deleteById(id);
    }

    public List<CategoryDto> listCategories() {
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getName))
                .map(cat -> new CategoryDto(
                        cat.getId(),
                        cat.getName(),
                        cat.getSlug(),
                        cat.getDescription(),
                        courseRepository.countByCategoryId(cat.getId())))
                .toList();
    }

    @Transactional
    public CategoryDto createCategory(CategoryRequest req) {
        if (categoryRepository.findByNameIgnoreCase(req.name().trim()).isPresent()) {
            throw new BadRequestException("Category already exists");
        }
        Category cat = new Category();
        cat.setName(req.name().trim());
        cat.setSlug(req.name().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        cat.setDescription(req.description());
        cat = categoryRepository.save(cat);
        return new CategoryDto(cat.getId(), cat.getName(), cat.getSlug(), cat.getDescription(), 0);
    }

    @Transactional
    public void deleteCategory(Long id) {
        if (courseRepository.countByCategoryId(id) > 0) {
            throw new BadRequestException("Cannot delete a category that still has courses");
        }
        categoryRepository.deleteById(id);
    }

    private void applyRequest(Course course, CourseRequest req, Category category) {
        course.setTitle(req.title().trim());
        course.setDescription(req.description().trim());
        course.setInstructor(req.instructor().trim());
        course.setPlatform(req.platform().trim());
        course.setCategory(category);
        course.setDifficulty(req.difficulty().trim());
        course.setDurationHours(req.durationHours());
        course.setPrice(req.price() != null ? req.price() : BigDecimal.ZERO);
        if (req.rating() != null) {
            course.setRating(req.rating());
        } else if (course.getRating() == null) {
            course.setRating(BigDecimal.valueOf(4.5));
        }
        if (req.enrollmentCount() != null) {
            course.setEnrollmentCount(req.enrollmentCount());
        }
        course.setCourseUrl(req.courseUrl() != null ? req.courseUrl() : "#course-preview");
        course.setThumbnailUrl(req.thumbnailUrl());
        course.setLanguage(req.language() != null && !req.language().isBlank() ? req.language() : "English");
        course.setTags(AuthService.joinComma(req.tags()));

        if (req.skills() != null) {
            Set<Skill> skillSet = new HashSet<>();
            for (String sName : req.skills()) {
                if (sName == null || sName.isBlank()) {
                    continue;
                }
                Skill skill = skillRepository.findByNameIgnoreCase(sName.trim())
                        .orElseGet(() -> {
                            Skill created = new Skill();
                            created.setName(sName.trim());
                            created.setDomain(category.getName());
                            return skillRepository.save(created);
                        });
                skillSet.add(skill);
            }
            course.setSkills(skillSet);
        }
    }

    public static CourseDto toDto(Course c) {
        List<String> skillNames = c.getSkills().stream()
                .map(Skill::getName)
                .sorted()
                .toList();
        return new CourseDto(
                c.getId(),
                c.getTitle(),
                c.getDescription(),
                c.getInstructor(),
                c.getPlatform(),
                c.getCategory().getId(),
                c.getCategory().getName(),
                c.getDifficulty(),
                c.getDurationHours(),
                c.getPrice(),
                c.getRating(),
                c.getEnrollmentCount(),
                c.getCourseUrl(),
                c.getThumbnailUrl(),
                c.getLanguage(),
                skillNames,
                UserProfileService.splitComma(c.getTags()),
                c.getCreatedAt()
        );
    }

    private static boolean blankOrEquals(String filter, String actual) {
        if (filter == null || filter.isBlank() || "all".equalsIgnoreCase(filter)) {
            return true;
        }
        return actual != null && actual.equalsIgnoreCase(filter.trim());
    }

    private static boolean matchesQuery(Course c, String q) {
        if (q.isEmpty()) {
            return true;
        }
        return c.getTitle().toLowerCase().contains(q)
                || c.getDescription().toLowerCase().contains(q)
                || c.getCategory().getName().toLowerCase().contains(q)
                || (c.getTags() != null && c.getTags().toLowerCase().contains(q))
                || c.getSkills().stream().anyMatch(s -> s.getName().toLowerCase().contains(q));
    }

    private static boolean matchesSkill(Course c, String skill) {
        if (skill == null || skill.isBlank() || "all".equalsIgnoreCase(skill)) {
            return true;
        }
        String needle = skill.trim().toLowerCase();
        return c.getSkills().stream().anyMatch(s -> s.getName().toLowerCase().contains(needle));
    }

    private static boolean matchesPrice(Course c, String priceType, BigDecimal maxPrice) {
        if ("free".equalsIgnoreCase(priceType) && c.getPrice().compareTo(BigDecimal.ZERO) > 0) {
            return false;
        }
        if ("paid".equalsIgnoreCase(priceType) && c.getPrice().compareTo(BigDecimal.ZERO) == 0) {
            return false;
        }
        return maxPrice == null || c.getPrice().compareTo(maxPrice) <= 0;
    }

    private static double relevanceScore(Course c, String q) {
        if (q.isEmpty()) {
            return c.getRating().doubleValue() * 20.0 + Math.log1p(c.getEnrollmentCount());
        }
        double score = c.getRating().doubleValue();
        if (c.getTitle().toLowerCase().contains(q)) score += 10.0;
        if (c.getCategory().getName().toLowerCase().contains(q)) score += 6.0;
        if (c.getSkills().stream().anyMatch(s -> s.getName().toLowerCase().contains(q))) score += 5.0;
        return score;
    }
}
