package com.bragancatech.repository;
import java.util.List;
import com.bragancatech.entity.ServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ServiceRepository extends JpaRepository<ServiceItem, Long> {
    List<ServiceItem> findByActiveTrueOrderByDisplayOrderAscNameAsc();
}
