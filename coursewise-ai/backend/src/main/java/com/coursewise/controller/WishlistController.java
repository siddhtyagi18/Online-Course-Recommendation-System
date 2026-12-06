package com.coursewise.controller;

import com.coursewise.dto.InteractionDtos.WishlistItemDto;
import com.coursewise.service.StudentActivityService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final StudentActivityService activityService;

    public WishlistController(StudentActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping("/{courseId}")
    public ResponseEntity<WishlistItemDto> addToWishlist(@PathVariable Long courseId, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(activityService.addToWishlist(auth.getName(), courseId));
    }

    @GetMapping
    public ResponseEntity<List<WishlistItemDto>> getWishlist(Authentication auth) {
        return ResponseEntity.ok(activityService.getWishlist(auth.getName()));
    }

    @DeleteMapping("/{courseId}")
    public ResponseEntity<Void> removeFromWishlist(@PathVariable Long courseId, Authentication auth) {
        activityService.removeFromWishlist(auth.getName(), courseId);
        return ResponseEntity.noContent().build();
    }
}
