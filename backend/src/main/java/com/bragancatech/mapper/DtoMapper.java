package com.bragancatech.mapper;

import java.util.Comparator;
import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.*;

public final class DtoMapper {
    private DtoMapper() {}

    public static ProfileResponse profile(Profile entity) {
        return new ProfileResponse(entity.getId(), entity.getCompanyName(), entity.getSlogan(),
                entity.getDescription(), entity.getAbout(), entity.getEmail(), entity.getPhone(),
                entity.getLinkedinUrl(), entity.getGithubUrl(), entity.getLogoUrl());
    }

    public static TechnologyResponse technology(Technology entity) {
        return new TechnologyResponse(entity.getId(), entity.getName(), entity.getCategory(),
                entity.getIcon(), entity.getDisplayOrder(), entity.isActive());
    }

    public static ServiceResponse service(ServiceItem entity) {
        return new ServiceResponse(entity.getId(), entity.getName(), entity.getDescription(),
                entity.getIcon(), entity.getDisplayOrder(), entity.isActive());
    }

    public static ExperienceResponse experience(Experience entity) {
        return new ExperienceResponse(entity.getId(), entity.getCompany(), entity.getPosition(),
                entity.getDescription(), entity.getStartDate(), entity.getEndDate(),
                entity.isCurrent(), entity.getDisplayOrder());
    }

    public static ContactResponse contact(Contact entity) {
        return new ContactResponse(entity.getId(), entity.getName(), entity.getEmail(),
                entity.getSubject(), entity.getMessage(), entity.isRead(), entity.getCreatedAt());
    }

    public static ProjectResponse project(Project entity) {
        var technologies = entity.getTechnologies().stream()
                .map(DtoMapper::technology)
                .sorted(Comparator.comparing(TechnologyResponse::name))
                .toList();
        return new ProjectResponse(entity.getId(), entity.getTitle(), entity.getDescription(),
                entity.getDetailedDescription(), entity.getImageUrl(), entity.getGithubUrl(),
                entity.getDemoUrl(), entity.getCategory(), entity.isFeatured(),
                entity.getDisplayOrder(), entity.isActive(), technologies);
    }
}
