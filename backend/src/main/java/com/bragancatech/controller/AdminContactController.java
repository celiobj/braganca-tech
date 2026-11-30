package com.bragancatech.controller;

import com.bragancatech.dto.ApiDtos.ContactResponse;
import com.bragancatech.service.ContactService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/contacts")
public class AdminContactController {
    private final ContactService service;

    public AdminContactController(ContactService service) {
        this.service = service;
    }

    @GetMapping
    public Page<ContactResponse> findAll(Pageable pageable) { return service.findAll(pageable); }

    @PutMapping("/{id}/read")
    public ContactResponse markAsRead(@PathVariable Long id) { return service.markAsRead(id); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
