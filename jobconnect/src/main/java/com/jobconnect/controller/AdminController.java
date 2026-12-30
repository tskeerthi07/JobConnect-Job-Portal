
package com.jobconnect.controller;

import com.jobconnect.entity.Admin;
import com.jobconnect.service.AdminService;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Register admin
    @PostMapping("/register")
    public ResponseEntity<?> registerAdmin(
            @RequestBody AdminRequest request) {

        try {
            if (request.email() == null || request.email().isBlank()
                    || request.password() == null
                    || request.password().length() < 8) {
                return ResponseEntity.badRequest()
                        .body(Map.of(
                            "message",
                            "Enter a valid email and password of at least 8 characters."
                        ));
            }

            Admin admin = adminService.registerAdmin(
                    request.email().trim().toLowerCase(),
                    request.password()
            );

            return ResponseEntity.ok(
                    Map.of(
                        "message", "Admin registered successfully!",
                        "email", admin.getEmail()
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Admin login
    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(
            @RequestBody AdminRequest request,
            HttpSession session) {

        if (request.email() == null || request.password() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email and password are required."));
        }

        String email = request.email().trim().toLowerCase();

        boolean valid = adminService.loginAdmin(
                email,
                request.password()
        );

        if (!valid) {
            return ResponseEntity.status(401)
                    .body(Map.of("message", "Invalid email or password."));
        }

        session.setAttribute("adminEmail", email);

        return ResponseEntity.ok(
                Map.of(
                    "message", "Login successful!",
                    "email", email
                )
        );
    }

    // Check login session
    @GetMapping("/check")
    public ResponseEntity<?> checkLogin(HttpSession session) {

        Object email = session.getAttribute("adminEmail");

        if (email == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("authenticated", false));
        }

        return ResponseEntity.ok(
                Map.of(
                    "authenticated", true,
                    "email", email
                )
        );
    }

    // Admin logout
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {

        session.invalidate();

        return ResponseEntity.ok(
                Map.of("message", "Logged out successfully!")
        );
    }

    public record AdminRequest(String email, String password) {
    }
}
