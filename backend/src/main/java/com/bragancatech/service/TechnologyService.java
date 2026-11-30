package com.bragancatech.service;

import java.util.List;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.Technology;
import com.bragancatech.exception.ResourceNotFoundException;
import com.bragancatech.mapper.DtoMapper;
import com.bragancatech.repository.TechnologyRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TechnologyService {
    private final TechnologyRepository repository;

    public TechnologyService(TechnologyRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TechnologyResponse> findPublic() {
        return repository.findByActiveTrueOrderByDisplayOrderAscNameAsc().stream()
                .map(DtoMapper::technology).toList();
    }

    @Transactional(readOnly = true)
    public Page<TechnologyResponse> findAdmin(Pageable pageable) {
        return repository.findAll(pageable).map(DtoMapper::technology);
    }

    @Transactional
    public TechnologyResponse create(TechnologyRequest request) {
        Technology entity = new Technology();
        apply(entity, request);
        return DtoMapper.technology(repository.save(entity));
    }

    @Transactional
    public TechnologyResponse update(Long id, TechnologyRequest request) {
        Technology entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tecnologia não encontrada"));
        apply(entity, request);
        return DtoMapper.technology(repository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Tecnologia não encontrada");
        repository.deleteById(id);
    }

    private void apply(Technology entity, TechnologyRequest request) {
        entity.setName(request.name());
        entity.setCategory(request.category());
        entity.setIcon(request.icon());
        entity.setDisplayOrder(request.displayOrder());
        entity.setActive(request.active());
    }
}
