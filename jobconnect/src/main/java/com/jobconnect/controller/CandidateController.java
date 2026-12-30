
package com.jobconnect.controller;

import com.jobconnect.entity.Candidate;
import com.jobconnect.entity.Application;
import com.jobconnect.service.CandidateService;
import com.jobconnect.service.ApplicationService;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/candidates")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class CandidateController {

    private final CandidateService candidateService;
    private final ApplicationService applicationService;

    public CandidateController(
            CandidateService candidateService,
            ApplicationService applicationService) {

        this.candidateService = candidateService;
        this.applicationService = applicationService;
    }

    // Candidate registration
    @PostMapping("/register")
    public Map<String, String> register(
            @RequestBody Candidate candidate) {

        String message =
                candidateService.registerCandidate(candidate);

        return Map.of("message", message);
    }

    // Candidate login
    @PostMapping("/login")
    public Map<String, String> login(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String email = request.get("email");
        String password = request.get("password");

        if (email == null || password == null ||
                !candidateService.loginCandidate(email, password)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        session.setAttribute("candidateEmail", email);

        return Map.of(
                "message", "Candidate login successful!",
                "email", email
        );
    }

    // Check candidate login
    @GetMapping("/check")
    public Map<String, Object> checkLogin(HttpSession session) {

        String email =
                (String) session.getAttribute("candidateEmail");

        if (email == null) {
            return Map.of("authenticated", false);
        }

        return Map.of(
                "authenticated", true,
                "email", email
        );
    }

    // View candidate profile
    @GetMapping("/profile")
    public Map<String, Object> getProfile(HttpSession session) {

        String email =
                (String) session.getAttribute("candidateEmail");

        if (email == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login first"
            );
        }

        Candidate candidate =
                candidateService.getCandidateProfile(email);

        Map<String, Object> profile = new HashMap<>();

        profile.put("id", candidate.getId());
        profile.put("fullName", candidate.getFullName());
        profile.put("email", candidate.getEmail());
        profile.put("phone", candidate.getPhone());
        profile.put("location", candidate.getLocation());
        profile.put("skills", candidate.getSkills());
        profile.put("education", candidate.getEducation());

        return profile;
    }

    // Update candidate profile
    @PutMapping("/profile")
    public Map<String, Object> updateProfile(
            @RequestBody Candidate updatedCandidate,
            HttpSession session) {

        String email =
                (String) session.getAttribute("candidateEmail");

        if (email == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login first"
            );
        }

        Candidate candidate =
                candidateService.updateCandidateProfile(
                        email,
                        updatedCandidate
                );

        Map<String, Object> response = new HashMap<>();

        response.put("message", "Profile updated successfully!");
        response.put("fullName", candidate.getFullName());
        response.put("email", candidate.getEmail());
        response.put("phone", candidate.getPhone());
        response.put("location", candidate.getLocation());
        response.put("skills", candidate.getSkills());
        response.put("education", candidate.getEducation());

        return response;
    }

    // Get candidate applications
    @GetMapping("/my-applications")
    public List<Application> getMyApplications(
            HttpSession session) {

        String email =
                (String) session.getAttribute("candidateEmail");

        if (email == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login first"
            );
        }

        return applicationService.getApplicationsByEmail(email);
    }

    // Candidate logout
    @PostMapping("/logout")
    public Map<String, String> logout(HttpSession session) {

        session.removeAttribute("candidateEmail");

        return Map.of(
                "message",
                "Candidate logged out successfully!"
        );
    }
}
