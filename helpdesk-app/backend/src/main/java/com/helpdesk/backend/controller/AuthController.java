package com.helpdesk.backend.controller;

import com.helpdesk.backend.model.User;
import com.helpdesk.backend.payload.request.LoginRequest;
import com.helpdesk.backend.payload.response.JwtResponse;
import com.helpdesk.backend.payload.response.MessageResponse;
import com.helpdesk.backend.repository.UserRepository;
import com.helpdesk.backend.security.jwt.JwtUtils;
import com.helpdesk.backend.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        System.out.println("=== LOGIN REQUEST RECEIVED ===");
        System.out.println("Username: " + loginRequest.getUsername());
        System.out.println("Password length: " + (loginRequest.getPassword() != null ? loginRequest.getPassword().length() : "null"));
        
        // Check if user exists
        Optional<User> userOpt = userRepository.findByUsername(loginRequest.getUsername());
        if (!userOpt.isPresent()) {
            System.out.println("User not found: " + loginRequest.getUsername());
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid username or password"));
        }
        
        User user = userOpt.get();
        System.out.println("Found user: " + user.getUsername() + " with role: " + user.getRole());
        
        // Test password encoding
        boolean passwordMatches = encoder.matches(loginRequest.getPassword(), user.getPassword());
        System.out.println("Password matches stored hash: " + passwordMatches);
        
        if (!passwordMatches) {
            System.out.println("Password mismatch for user: " + loginRequest.getUsername());
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid username or password"));
        }
        
        try {
            System.out.println("Attempting authentication...");
            
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

            System.out.println("Authentication successful!");
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            String role = userDetails.getAuthorities().stream()
                    .map(item -> item.getAuthority())
                    .findFirst()
                    .orElse("ROLE_USER")
                    .replace("ROLE_", "");

            System.out.println("JWT generated successfully for user: " + userDetails.getUsername());
            
            return ResponseEntity.ok(new JwtResponse(jwt,
                    userDetails.getId(),
                    userDetails.getUsername(),
                    userDetails.getEmail(),
                    userDetails.getFirstName(),
                    userDetails.getLastName(),
                    role));
        } catch (Exception e) {
            System.out.println("=== AUTHENTICATION FAILED ===");
            System.out.println("Exception type: " + e.getClass().getSimpleName());
            System.out.println("Exception message: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid username or password"));
        }
    }

    @GetMapping("/debug")
    public ResponseEntity<?> debugAuth() {
        System.out.println("=== DEBUG AUTHENTICATION ===");
        
        long userCount = userRepository.count();
        System.out.println("Total users in database: " + userCount);
        
        if (userCount > 0) {
            Optional<User> adminUser = userRepository.findByUsername("admin");
            if (adminUser.isPresent()) {
                User admin = adminUser.get();
                System.out.println("Admin user found:");
                System.out.println("- Username: " + admin.getUsername());
                System.out.println("- Email: " + admin.getEmail());
                System.out.println("- Role: " + admin.getRole());
                System.out.println("- Password hash length: " + admin.getPassword().length());
                
                // Test password encoding
                boolean testPassword = encoder.matches("admin123", admin.getPassword());
                System.out.println("- Password 'admin123' matches: " + testPassword);
            } else {
                System.out.println("Admin user NOT found");
            }
        }
        
        return ResponseEntity.ok(new MessageResponse("Debug info logged to console"));
    }




    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Not authenticated"));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String role = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .findFirst()
                .orElse("ROLE_USER")
                .replace("ROLE_", "");

        return ResponseEntity.ok(new JwtResponse(null,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                userDetails.getFirstName(),
                userDetails.getLastName(),
                role));
    }
}
