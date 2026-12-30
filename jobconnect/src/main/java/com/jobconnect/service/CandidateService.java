
package com.jobconnect.service;

import com.jobconnect.entity.Candidate;
import com.jobconnect.repository.CandidateRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CandidateService {

    private final CandidateRepository candidateRepository;
    private final PasswordEncoder passwordEncoder;

    public CandidateService(
            CandidateRepository candidateRepository,
            PasswordEncoder passwordEncoder) {

        this.candidateRepository = candidateRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Candidate registration
    public String registerCandidate(Candidate candidate) {

        String email = candidate.getEmail().trim().toLowerCase();

        if (candidateRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already registered!");
        }

        candidate.setEmail(email);

        candidate.setPassword(
                passwordEncoder.encode(candidate.getPassword())
        );

        candidateRepository.save(candidate);

        return "Candidate registered successfully!";
    }

    // Candidate login
    public boolean loginCandidate(String email, String password) {

        if (email == null || password == null) {
            return false;
        }

        String normalizedEmail = email.trim().toLowerCase();

        return candidateRepository.findByEmail(normalizedEmail)
                .map(candidate -> {

                    String storedPassword = candidate.getPassword();

                    return storedPassword != null &&
                            passwordEncoder.matches(
                                    password,
                                    storedPassword
                            );
                })
                .orElse(false);
    }

    // Get candidate profile
    public Candidate getCandidateProfile(String email) {

        return candidateRepository.findByEmail(
                email.trim().toLowerCase()
        ).orElseThrow(() ->
                new RuntimeException("Candidate not found!")
        );
    }

    // Update candidate profile
    public Candidate updateCandidateProfile(
            String email,
            Candidate updatedCandidate) {

        Candidate candidate = getCandidateProfile(email);

        candidate.setFullName(updatedCandidate.getFullName());
        candidate.setPhone(updatedCandidate.getPhone());
        candidate.setLocation(updatedCandidate.getLocation());
        candidate.setSkills(updatedCandidate.getSkills());
        candidate.setEducation(updatedCandidate.getEducation());

        return candidateRepository.save(candidate);
    }
}
