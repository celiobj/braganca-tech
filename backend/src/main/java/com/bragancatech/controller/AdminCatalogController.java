package com.bragancatech.controller;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.service.*;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {
    private final TechnologyService technologyService;
    private final ServiceService serviceService;
    private final ExperienceService experienceService;
    private final ProfileService profileService;
    private final DashboardService dashboardService;

    public AdminCatalogController(TechnologyService technologyService,
                                  ServiceService serviceService,
                                  ExperienceService experienceService,
                                  ProfileService profileService,
                                  DashboardService dashboardService) {
        this.technologyService = technologyService;
        this.serviceService = serviceService;
        this.experienceService = experienceService;
        this.profileService = profileService;
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() { return dashboardService.getDashboard(); }

    @GetMapping("/technologies")
    public Page<TechnologyResponse> technologies(Pageable pageable) {
        return technologyService.findAdmin(pageable);
    }

    @PostMapping("/technologies")
    @ResponseStatus(HttpStatus.CREATED)
    public TechnologyResponse createTechnology(@Valid @RequestBody TechnologyRequest request) {
        return technologyService.create(request);
    }

    @PutMapping("/technologies/{id}")
    public TechnologyResponse updateTechnology(@PathVariable Long id,
                                                @Valid @RequestBody TechnologyRequest request) {
        return technologyService.update(id, request);
    }

    @DeleteMapping("/technologies/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTechnology(@PathVariable Long id) { technologyService.delete(id); }

    @GetMapping("/services")
    public Page<ServiceResponse> services(Pageable pageable) {
        return serviceService.findAdmin(pageable);
    }

    @PostMapping("/services")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceResponse createService(@Valid @RequestBody ServiceRequest request) {
        return serviceService.create(request);
    }

    @PutMapping("/services/{id}")
    public ServiceResponse updateService(@PathVariable Long id,
                                         @Valid @RequestBody ServiceRequest request) {
        return serviceService.update(id, request);
    }

    @DeleteMapping("/services/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(@PathVariable Long id) { serviceService.delete(id); }

    @GetMapping("/experiences")
    public java.util.List<ExperienceResponse> experiences() { return experienceService.findAll(); }

    @PostMapping("/experiences")
    @ResponseStatus(HttpStatus.CREATED)
    public ExperienceResponse createExperience(@Valid @RequestBody ExperienceRequest request) {
        return experienceService.create(request);
    }

    @PutMapping("/experiences/{id}")
    public ExperienceResponse updateExperience(@PathVariable Long id,
                                                @Valid @RequestBody ExperienceRequest request) {
        return experienceService.update(id, request);
    }

    @DeleteMapping("/experiences/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExperience(@PathVariable Long id) { experienceService.delete(id); }

    @PutMapping("/profile")
    public ProfileResponse updateProfile(@Valid @RequestBody ProfileRequest request) {
        return profileService.update(request);
    }
}
