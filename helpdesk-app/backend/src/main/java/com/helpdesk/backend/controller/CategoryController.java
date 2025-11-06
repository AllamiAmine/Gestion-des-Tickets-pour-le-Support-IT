package com.helpdesk.backend.controller;

import com.helpdesk.backend.model.TicketCategory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CategoryController {

    // Simple DTO class for category response
    public static class CategoryResponse {
        private int id;
        private String name;

        public CategoryResponse(int id, String name) {
            this.id = id;
            this.name = name;
        }

        public int getId() {
            return id;
        }

        public void setId(int id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllActiveCategories() {
        // Convert TicketCategory enum to the format expected by frontend
        List<CategoryResponse> categories = Arrays.stream(TicketCategory.values())
                .map(category -> new CategoryResponse(category.ordinal() + 1, category.name()))
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(categories);
    }
}
