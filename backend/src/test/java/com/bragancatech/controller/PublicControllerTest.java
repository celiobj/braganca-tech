package com.bragancatech.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import com.bragancatech.dto.ApiDtos;
import com.bragancatech.service.ContactService;
import com.bragancatech.service.ExperienceService;
import com.bragancatech.service.ProfileService;
import com.bragancatech.service.ProjectService;
import com.bragancatech.service.ServiceService;
import com.bragancatech.service.TechnologyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PublicController.class)
class PublicControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockBean private ProfileService profileService;
    @MockBean private ProjectService projectService;
    @MockBean private TechnologyService technologyService;
    @MockBean private ServiceService serviceService;
    @MockBean private ContactService contactService;
    @MockBean private ExperienceService experienceService;

    @Test
    void shouldReturnProfile() throws Exception {
        when(profileService.getPublic()).thenReturn(
                new ApiDtos.ProfileResponse(1L, "BRAGANÇA TECH", "Software Engineering",
                        "Descrição", "Sobre", "contato@braganca-tech.com", null,
                        null, null, null));

        mvc.perform(get("/api/public/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName").value("BRAGANÇA TECH"));
    }

    @Test
    void shouldRejectInvalidContact() throws Exception {
        mvc.perform(post("/api/public/contacts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"email\":\"invalid\",\"subject\":\"\",\"message\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void shouldReturnServices() throws Exception {
        when(serviceService.findPublic()).thenReturn(List.of(
                new ApiDtos.ServiceResponse(1L, "APIs", "APIs REST", "api", 1, true)));

        mvc.perform(get("/api/public/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("APIs"));
    }
}
