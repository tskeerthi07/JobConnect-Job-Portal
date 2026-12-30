
package com.jobconnect.controller;

import com.jobconnect.entity.Application;
import com.jobconnect.service.ApplicationService;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // Submit application only for logged-in candidates
    @PostMapping
    public Application submitApplication(
            @RequestBody Application application,
            HttpSession session) {

        String candidateEmail =
                (String) session.getAttribute("candidateEmail");

        if (candidateEmail == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login as a candidate before applying"
            );
        }

        // Always use the email from the login session
        application.setEmail(candidateEmail);

        return applicationService.submitApplication(application);
    }

    // Get all applications (Admin access)
    @GetMapping
    public List<Application> getAllApplications() {
        return applicationService.getAllApplications();
    }

    // Get applications for a particular job (Admin access)
    @GetMapping("/job/{jobId}")
    public List<Application> getApplicationsByJobId(
            @PathVariable Long jobId) {

        return applicationService.getApplicationsByJobId(jobId);
    }

    // Update application status (Admin access)
    @PutMapping("/{id}/status")
    public Application updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return applicationService.updateStatus(id, status);
    }
}
