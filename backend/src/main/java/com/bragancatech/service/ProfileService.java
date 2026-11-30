package com.bragancatech.service;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.Profile;
import com.bragancatech.exception.ResourceNotFoundException;
import com.bragancatech.mapper.DtoMapper;
import com.bragancatech.repository.ProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
    private final ProfileRepository repository;

    public ProfileService(ProfileRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public ProfileResponse getPublic() {
        return DtoMapper.profile(repository.findById(1L)
                .orElseThrow(() -> new ResourceNotFoundException("Perfil institucional não encontrado")));
    }

    @Transactional
    public ProfileResponse update(ProfileRequest request) {
        Profile profile = repository.findById(1L).orElseGet(Profile::new);
        if (profile.getId() == null) profile.setId(1L);
        profile.setCompanyName(request.companyName());
        profile.setSlogan(request.slogan());
        profile.setDescription(request.description());
        profile.setAbout(request.about());
        profile.setEmail(request.email());
        profile.setPhone(request.phone());
        profile.setLinkedinUrl(request.linkedinUrl());
        profile.setGithubUrl(request.githubUrl());
        profile.setLogoUrl(request.logoUrl());
        return DtoMapper.profile(repository.save(profile));
    }
}
