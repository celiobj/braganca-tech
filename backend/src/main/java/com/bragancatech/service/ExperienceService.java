package com.bragancatech.service;

import java.util.List;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.Experience;
import com.bragancatech.exception.ResourceNotFoundException;
import com.bragancatech.mapper.DtoMapper;
import com.bragancatech.repository.ExperienceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ExperienceService {
    private final ExperienceRepository repository;

    public ExperienceService(ExperienceRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ExperienceResponse> findAll() {
        return repository.findAllByOrderByDisplayOrderAscIdAsc().stream()
                .map(DtoMapper::experience).toList();
    }

    @Transactional
    public ExperienceResponse create(ExperienceRequest request) {
        Experience entity = new Experience();
        apply(entity, request);
        return DtoMapper.experience(repository.save(entity));
    }

    @Transactional
    public ExperienceResponse update(Long id, ExperienceRequest request) {
        Experience entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Experiência não encontrada"));
        apply(entity, request);
        return DtoMapper.experience(repository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Experiência não encontrada");
        repository.deleteById(id);
    }

    private void apply(Experience entity, ExperienceRequest request) {
        entity.setCompany(request.company());
        entity.setPosition(request.position());
        entity.setDescription(request.description());
        entity.setStartDate(request.startDate());
        entity.setEndDate(request.endDate());
        entity.setCurrent(request.current());
        entity.setDisplayOrder(request.displayOrder());
    }
}
