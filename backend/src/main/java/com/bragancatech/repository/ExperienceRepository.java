package com.bragancatech.repository;
import java.util.List;
import com.bragancatech.entity.Experience;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ExperienceRepository extends JpaRepository<Experience, Long> {
    List<Experience> findAllByOrderByDisplayOrderAscIdAsc();
}
