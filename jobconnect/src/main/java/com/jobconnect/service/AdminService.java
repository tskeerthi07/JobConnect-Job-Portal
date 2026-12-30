
package com.jobconnect.service;

import com.jobconnect.entity.Admin;
import com.jobconnect.repository.AdminRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Admin registerAdmin(String email, String password) {

        if (adminRepository.existsByEmail(email)) {
            throw new RuntimeException("Admin email already exists");
        }

        Admin admin = new Admin();
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));

        return adminRepository.save(admin);
    }

    public boolean loginAdmin(String email, String password) {

        return adminRepository.findByEmail(email)
                .map(admin ->
                        passwordEncoder.matches(
                                password,
                                admin.getPassword()
                        )
                )
                .orElse(false);
    }
}

