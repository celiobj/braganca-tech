package com.bragancatech.service;

import java.util.List;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.ServiceItem;
import com.bragancatech.exception.ResourceNotFoundException;
import com.bragancatech.mapper.DtoMapper;
import com.bragancatech.repository.ServiceRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ServiceService {
    private final ServiceRepository repository;

    public ServiceService(ServiceRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> findPublic() {
        return repository.findByActiveTrueOrderByDisplayOrderAscNameAsc().stream()
                .map(DtoMapper::service).toList();
    }

    @Transactional(readOnly = true)
    public Page<ServiceResponse> findAdmin(Pageable pageable) {
        return repository.findAll(pageable).map(DtoMapper::service);
    }

    @Transactional
    public ServiceResponse create(ServiceRequest request) {
        ServiceItem entity = new ServiceItem();
        apply(entity, request);
        return DtoMapper.service(repository.save(entity));
    }

    @Transactional
    public ServiceResponse update(Long id, ServiceRequest request) {
        ServiceItem entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serviço não encontrado"));
        apply(entity, request);
        return DtoMapper.service(repository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Serviço não encontrado");
        repository.deleteById(id);
    }

    private void apply(ServiceItem entity, ServiceRequest request) {
        entity.setName(request.name());
        entity.setDescription(request.description());
        entity.setIcon(request.icon());
        entity.setDisplayOrder(request.displayOrder());
        entity.setActive(request.active());
    }
}
