package com.bragancatech.repository;
import java.util.List;
import com.bragancatech.entity.Technology;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TechnologyRepository extends JpaRepository<Technology, Long> {
    List<Technology> findByActiveTrueOrderByDisplayOrderAscNameAsc();
}
