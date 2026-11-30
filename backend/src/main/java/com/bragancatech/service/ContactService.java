package com.bragancatech.service;

import com.bragancatech.dto.ApiDtos.*;
import com.bragancatech.entity.Contact;
import com.bragancatech.exception.ResourceNotFoundException;
import com.bragancatech.mapper.DtoMapper;
import com.bragancatech.repository.ContactRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {
    private final ContactRepository repository;

    public ContactService(ContactRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public ContactResponse create(ContactRequest request) {
        Contact entity = new Contact();
        entity.setName(request.name());
        entity.setEmail(request.email());
        entity.setSubject(request.subject());
        entity.setMessage(request.message());
        entity.setRead(false);
        return DtoMapper.contact(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public Page<ContactResponse> findAll(Pageable pageable) {
        return repository.findAllByOrderByCreatedAtDesc(pageable).map(DtoMapper::contact);
    }

    @Transactional
    public ContactResponse markAsRead(Long id) {
        Contact contact = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mensagem não encontrada"));
        contact.setRead(true);
        return DtoMapper.contact(repository.save(contact));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Mensagem não encontrada");
        repository.deleteById(id);
    }
}
