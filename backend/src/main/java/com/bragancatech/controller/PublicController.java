package com.bragancatech.controller;

import java.util.List;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.service.ContactService;
import com.bragancatech.service.ExperienceService;
import com.bragancatech.service.ProfileService;
import com.bragancatech.service.ProjectService;
import com.bragancatech.service.ServiceService;
import com.bragancatech.service.TechnologyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final ProfileService profileService;
    private final ProjectService projectService;
    private final TechnologyService technologyService;
    private final ServiceService serviceService;
    private final ContactService contactService;
    private final ExperienceService experienceService;

    public PublicController(ProfileService profileService, ProjectService projectService,
                            TechnologyService technologyService, ServiceService serviceService,
                            ContactService contactService, ExperienceService experienceService) {
        this.profileService = profileService;
        this.projectService = projectService;
        this.technologyService = technologyService;
        this.serviceService = serviceService;
        this.contactService = contactService;
        this.experienceService = experienceService;
    }

    @GetMapping("/profile")
    public ProfileResponse profile() { return profileService.getPublic(); }

    @GetMapping("/projects")
    public List<ProjectResponse> projects() { return projectService.findPublic(); }

    @GetMapping("/projects/featured")
    public List<ProjectResponse> featuredProjects() { return projectService.findFeatured(); }

    @GetMapping("/projects/{id}")
    public ProjectResponse project(@PathVariable Long id) { return projectService.findPublicById(id); }

    @GetMapping("/technologies")
    public List<TechnologyResponse> technologies() { return technologyService.findPublic(); }

    @GetMapping("/services")
    public List<ServiceResponse> services() { return serviceService.findPublic(); }

    @GetMapping("/experiences")
    public List<ExperienceResponse> experiences() { return experienceService.findAll(); }

    @PostMapping("/contacts")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse contact(@Valid @RequestBody ContactRequest request) {
        contactService.create(request);
        return new MessageResponse("Mensagem enviada com sucesso");
    }
}
