package com.bragancatech.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import com.bragancatech.dto.ApiDtos;
import com.bragancatech.service.DashboardService;
import com.bragancatech.security.CookieBearerTokenResolver;
import com.bragancatech.security.SecurityErrorResponseWriter;
import com.bragancatech.service.ContactService;
import com.bragancatech.service.ExperienceService;
import com.bragancatech.service.ProfileService;
import com.bragancatech.service.ProjectService;
import com.bragancatech.service.ServiceService;
import com.bragancatech.service.TechnologyService;
import com.bragancatech.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.TestPropertySource;
import org.springframework.security.test.context.support.WithMockUser;

@WebMvcTest({PublicController.class, AdminCatalogController.class})
@Import({SecurityConfig.class, CookieBearerTokenResolver.class, SecurityErrorResponseWriter.class})
@TestPropertySource(properties = "app.security.jwt.secret=test-only-secret-with-at-least-32-bytes")
class PublicControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockBean private ProfileService profileService;
    @MockBean private ProjectService projectService;
    @MockBean private TechnologyService technologyService;
    @MockBean private ServiceService serviceService;
    @MockBean private ContactService contactService;
    @MockBean private ExperienceService experienceService;
    @MockBean private DashboardService dashboardService;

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
                .with(csrf())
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

    @Test
    void shouldRequireAdministratorForAdminApi() throws Exception {
        mvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void shouldAllowAdministratorToAccessAdminApi() throws Exception {
        when(dashboardService.getDashboard()).thenReturn(new ApiDtos.DashboardResponse(1, 2, 3, 4, 1));

        mvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadMessages").value(1));
    }

    @Test
    void shouldRequireCsrfForPublicContactSubmission() throws Exception {
        mvc.perform(post("/api/public/contacts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Person\",\"email\":\"person@example.com\",\"subject\":\"Hello\",\"message\":\"Message\"}"))
                .andExpect(status().isForbidden());
    }
}
