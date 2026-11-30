package com.bragancatech.service;

import com.bragancatech.dto.ApiDtos.DashboardResponse;
import com.bragancatech.repository.ContactRepository;
import com.bragancatech.repository.ProjectRepository;
import com.bragancatech.repository.ServiceRepository;
import com.bragancatech.repository.TechnologyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private final ProjectRepository projectRepository;
    private final TechnologyRepository technologyRepository;
    private final ServiceRepository serviceRepository;
    private final ContactRepository contactRepository;

    public DashboardService(ProjectRepository projectRepository,
                            TechnologyRepository technologyRepository,
                            ServiceRepository serviceRepository,
                            ContactRepository contactRepository) {
        this.projectRepository = projectRepository;
        this.technologyRepository = technologyRepository;
        this.serviceRepository = serviceRepository;
        this.contactRepository = contactRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        return new DashboardResponse(
                projectRepository.count(),
                technologyRepository.count(),
                serviceRepository.count(),
                contactRepository.count(),
                contactRepository.countByReadFalse());
    }
}
