package com.bragancatech.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;

import com.bragancatech.dto.ApiDtos.ContactRequest;
import com.bragancatech.entity.Contact;
import com.bragancatech.repository.ContactRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactRepository repository;

    @Test
    void shouldCreateUnreadContact() throws Exception {
        when(repository.save(any(Contact.class))).thenAnswer(invocation -> {
            Contact contact = invocation.getArgument(0);
            var idField = Contact.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(contact, 10L);
            var createdField = Contact.class.getDeclaredField("createdAt");
            createdField.setAccessible(true);
            createdField.set(contact, Instant.now());
            return contact;
        });

        ContactService service = new ContactService(repository);
        var response = service.create(new ContactRequest(
                "Maria", "maria@example.com", "Projeto", "Gostaria de conversar."));

        assertThat(response.read()).isFalse();
        verify(repository).save(any(Contact.class));
    }
}
