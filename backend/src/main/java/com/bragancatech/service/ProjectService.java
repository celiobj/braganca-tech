package com.bragancatech.service;

import java.util.HashSet;
import java.util.List;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.Project;
import com.bragancatech.entity.Technology;
import com.bragancatech.exception.ResourceNotFoundException;
import com.bragancatech.mapper.DtoMapper;
import com.bragancatech.repository.ProjectRepository;
import com.bragancatech.repository.TechnologyRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final TechnologyRepository technologyRepository;

    public ProjectService(ProjectRepository projectRepository,
                          TechnologyRepository technologyRepository) {
        this.projectRepository = projectRepository;
        this.technologyRepository = technologyRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> findPublic() {
        return projectRepository.findByActiveTrueOrderByDisplayOrderAscCreatedAtDesc()
                .stream().map(DtoMapper::project).toList();
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> findFeatured() {
        return projectRepository.findByActiveTrueAndFeaturedTrueOrderByDisplayOrderAscCreatedAtDesc()
                .stream().map(DtoMapper::project).toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse findPublicById(Long id) {
        return DtoMapper.project(projectRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Projeto não encontrado")));
    }

    @Transactional(readOnly = true)
    public Page<ProjectResponse> findAdmin(Pageable pageable) {
        return projectRepository.findAll(pageable).map(DtoMapper::project);
    }

    @Transactional
    public ProjectResponse create(ProjectRequest request) {
        Project entity = new Project();
        apply(entity, request);
        return DtoMapper.project(projectRepository.save(entity));
    }

    @Transactional
    public ProjectResponse update(Long id, ProjectRequest request) {
        Project entity = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Projeto não encontrado"));
        apply(entity, request);
        return DtoMapper.project(projectRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!projectRepository.existsById(id)) throw new ResourceNotFoundException("Projeto não encontrado");
        projectRepository.deleteById(id);
    }

    private void apply(Project entity, ProjectRequest request) {
        entity.setTitle(request.title());
        entity.setDescription(request.description());
        entity.setDetailedDescription(request.detailedDescription());
        entity.setImageUrl(request.imageUrl());
        entity.setGithubUrl(request.githubUrl());
        entity.setDemoUrl(request.demoUrl());
        entity.setCategory(request.category());
        entity.setFeatured(request.featured());
        entity.setDisplayOrder(request.displayOrder());
        entity.setActive(request.active());

        var ids = request.technologyIds() == null ? List.<Long>of() : request.technologyIds();
        var technologies = new HashSet<Technology>();
        for (Long id : ids) {
            technologies.add(technologyRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Tecnologia " + id + " não encontrada")));
        }
        entity.setTechnologies(technologies);
    }
}
