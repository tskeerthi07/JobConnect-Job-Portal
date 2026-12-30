
package com.jobconnect.config;

import jakarta.servlet.DispatcherType;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            AdminSessionFilter adminSessionFilter
    ) throws Exception {

        http
            .cors(cors ->
                cors.configurationSource(corsConfigurationSource())
            )

            .csrf(AbstractHttpConfigurer::disable)

            .addFilterBefore(
                adminSessionFilter,
                AnonymousAuthenticationFilter.class
            )

            .authorizeHttpRequests(auth -> auth

                // Allow error handling
                .dispatcherTypeMatchers(
                    DispatcherType.ERROR
                ).permitAll()

                // Allow CORS preflight requests
                .requestMatchers(
                    HttpMethod.OPTIONS,
                    "/**"
                ).permitAll()

                // Admin authentication
                .requestMatchers("/api/admin/register").permitAll()
                .requestMatchers("/api/admin/login").permitAll()
                .requestMatchers("/api/admin/check").permitAll()
                .requestMatchers("/api/admin/logout").permitAll()

                // Candidate authentication
                .requestMatchers("/api/candidates/register").permitAll()
                .requestMatchers("/api/candidates/login").permitAll()
                .requestMatchers("/api/candidates/logout").permitAll()
                .requestMatchers("/api/candidates/check").permitAll()

                // Candidate dashboard
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/candidates/my-applications"
                ).permitAll()

                // Candidate profile - session validation
                // is handled inside CandidateController
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/candidates/profile"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/candidates/profile"
                ).permitAll()

                // Public job browsing
                .requestMatchers("/api/jobs").permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/jobs/**"
                ).permitAll()

                // Application submission
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/applications"
                ).permitAll()

                // Resume upload
                .requestMatchers(
                    "/api/resumes/upload"
                ).permitAll()

                .requestMatchers("/test").permitAll()

                // Admin protected APIs
                .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                .requestMatchers("/api/applications/**")
                    .hasRole("ADMIN")

                .requestMatchers("/api/resumes/download/**")
                    .hasRole("ADMIN")

                // Admin-only job management
                .requestMatchers(HttpMethod.POST, "/api/jobs/**")
                    .hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT, "/api/jobs/**")
                    .hasRole("ADMIN")

                .requestMatchers(HttpMethod.DELETE, "/api/jobs/**")
                    .hasRole("ADMIN")

                // All remaining requests require authentication
                .anyRequest().authenticated()
            )

            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable);

        return http.build();
    }

    @Bean
    public FilterRegistrationBean<AdminSessionFilter>
    adminFilterRegistration(AdminSessionFilter filter) {

        FilterRegistrationBean<AdminSessionFilter> registration =
                new FilterRegistrationBean<>(filter);

        registration.setEnabled(false);

        return registration;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
            List.of("*")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
            "/**",
            configuration
        );

        return source;
    }
}
