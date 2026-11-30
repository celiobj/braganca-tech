package com.bragancatech.repository;
import java.util.List;
import java.util.Optional;
import com.bragancatech.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByActiveTrueOrderByDisplayOrderAscCreatedAtDesc();
    List<Project> findByActiveTrueAndFeaturedTrueOrderByDisplayOrderAscCreatedAtDesc();
    Optional<Project> findByIdAndActiveTrue(Long id);
}
