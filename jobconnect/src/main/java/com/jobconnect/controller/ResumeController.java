
package com.jobconnect.controller;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class ResumeController {

    private final Path uploadDirectory =
            Path.of("uploads", "resumes").toAbsolutePath();

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(
            @RequestParam("file") MultipartFile file,
            HttpSession session) {

        // Verify candidate login session
        String candidateEmail =
                (String) session.getAttribute("candidateEmail");

        if (candidateEmail == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login as a candidate before uploading a resume.");
        }

        try {
            // Check empty file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("Please select a PDF file.");
            }

            // Check PDF extension
            String originalName = file.getOriginalFilename();

            if (originalName == null ||
                    !originalName.toLowerCase().endsWith(".pdf")) {
                return ResponseEntity.badRequest()
                        .body("Only PDF files are allowed.");
            }

            // Check file size
            if (file.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest()
                        .body("File size must be less than 5 MB.");
            }

            // Create upload directory
            Files.createDirectories(uploadDirectory);

            // Generate unique file name
            String savedFileName =
                    UUID.randomUUID() + ".pdf";

            Path filePath =
                    uploadDirectory.resolve(savedFileName);

            // Save resume
            Files.copy(file.getInputStream(), filePath);

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Resume uploaded successfully!",
                            "fileName", savedFileName
                    )
            );

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Resume upload failed.");
        }
    }
}
