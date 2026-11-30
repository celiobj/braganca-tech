package com.bragancatech.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ApiDtos {
    private ApiDtos() {}

    public record ProfileRequest(
            @NotBlank @Size(max = 120) String companyName,
            @NotBlank @Size(max = 180) String slogan,
            @Size(max = 4000) String description,
            @Size(max = 4000) String about,
            @Email @Size(max = 180) String email,
            @Size(max = 30) String phone,
            @Size(max = 255) String linkedinUrl,
            @Size(max = 255) String githubUrl,
            @Size(max = 255) String logoUrl) {}

    public record ProfileResponse(Long id, String companyName, String slogan, String description,
                                  String about, String email, String phone, String linkedinUrl,
                                  String githubUrl, String logoUrl) {}

    public record TechnologyRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Size(max = 50) String category,
            @Size(max = 100) String icon,
            @NotNull Integer displayOrder,
            boolean active) {}
    public record TechnologyResponse(Long id, String name, String category, String icon,
                                     Integer displayOrder, boolean active) {}

    public record ServiceRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 500) String description,
            @Size(max = 100) String icon,
            @NotNull Integer displayOrder,
            boolean active) {}
    public record ServiceResponse(Long id, String name, String description, String icon,
                                  Integer displayOrder, boolean active) {}

    public record ExperienceRequest(
            @NotBlank @Size(max = 120) String company,
            @NotBlank @Size(max = 120) String position,
            @Size(max = 4000) String description,
            LocalDate startDate,
            LocalDate endDate,
            boolean current,
            @NotNull Integer displayOrder) {}
    public record ExperienceResponse(Long id, String company, String position, String description,
                                     LocalDate startDate, LocalDate endDate, boolean current,
                                     Integer displayOrder) {}

    public record ProjectRequest(
            @NotBlank @Size(max = 180) String title,
            @NotBlank @Size(max = 500) String description,
            @Size(max = 4000) String detailedDescription,
            @Size(max = 255) String imageUrl,
            @Size(max = 255) String githubUrl,
            @Size(max = 255) String demoUrl,
            @Size(max = 80) String category,
            boolean featured,
            @NotNull Integer displayOrder,
            boolean active,
            List<@NotNull Long> technologyIds) {}

    public record ProjectResponse(Long id, String title, String description,
                                  String detailedDescription, String imageUrl, String githubUrl,
                                  String demoUrl, String category, boolean featured,
                                  Integer displayOrder, boolean active,
                                  List<TechnologyResponse> technologies) {}

    public record ContactRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(max = 180) String subject,
            @NotBlank @Size(max = 4000) String message) {}
    public record ContactResponse(Long id, String name, String email, String subject,
                                  String message, boolean read, Instant createdAt) {}

    public record DashboardResponse(long projects, long technologies, long services,
                                    long messages, long unreadMessages) {}

    public record MessageResponse(String message) {}
}
