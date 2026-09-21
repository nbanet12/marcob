package com.objet.jewelry.admin;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.objet.jewelry.cms.SiteContentDefaults;
import com.objet.jewelry.auth.AppUser;
import com.objet.jewelry.auth.AuthUserPrincipal;
import com.objet.jewelry.auth.UserRole;
import com.objet.jewelry.auth.dto.UserDto;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class AdminLiveIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired AdminEventService events;

    @Test
    void customFeatureBlocksDirectApiRequestsWhileAdminHistoryRemainsAccessible() throws Exception {
        AuthUserPrincipal principal = new AuthUserPrincipal(UserDto.from(new AppUser(
                UUID.randomUUID(), "custom-test@example.com", "Test", UserRole.USER)), "");
        mvc.perform(put("/api/admin/content/settings").with(user("operator").roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON).content(SiteContentDefaults.SETTINGS))
                .andExpect(status().isOk());
        mvc.perform(get("/api/custom-requests").with(user(principal))).andExpect(status().isNotFound());
        mvc.perform(post("/api/custom-requests").with(user(principal))
                .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Ring\",\"description\":\"Custom ring\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/admin/custom-requests").with(user("operator").roles("ADMIN")))
                .andExpect(status().isOk());
        mvc.perform(put("/api/admin/content/settings").with(user("operator").roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON).content(SiteContentDefaults.SETTINGS.replace("\"customPageEnabled\": false", "\"customPageEnabled\": true")))
                .andExpect(status().isOk());
        try {
            mvc.perform(get("/api/custom-requests").with(user(principal))).andExpect(status().isOk());
            mvc.perform(post("/api/custom-requests").with(user(principal))
                    .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Ring\",\"description\":\"Custom ring\"}"))
                    .andExpect(status().isOk());
        } finally {
            mvc.perform(put("/api/admin/content/settings").with(user("operator").roles("ADMIN"))
                    .contentType(MediaType.APPLICATION_JSON).content(SiteContentDefaults.SETTINGS))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void onlyAdminsCanStreamAndSuccessfulCmsSaveReachesBothConnections() throws Exception {
        mvc.perform(get("/api/admin/events")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/events").with(user("customer").roles("USER")))
                .andExpect(status().isForbidden());
        MvcResult first = mvc.perform(get("/api/admin/events").with(user("first").roles("ADMIN")))
                .andExpect(status().isOk()).andExpect(request().asyncStarted()).andReturn();
        MvcResult second = mvc.perform(get("/api/admin/events").with(user("second").roles("ADMIN")))
                .andExpect(status().isOk()).andExpect(request().asyncStarted()).andReturn();
        try {
            assertTrue(first.getResponse().getContentAsString().contains("event:ready"));
            mvc.perform(put("/api/admin/content/appearance").with(user("first").roles("ADMIN"))
                    .contentType(MediaType.APPLICATION_JSON).content(SiteContentDefaults.APPEARANCE))
                    .andExpect(status().isOk());
            assertTrue(first.getResponse().getContentAsString().contains("event:change"));
            assertTrue(second.getResponse().getContentAsString().contains("event:change"));
            assertTrue(second.getResponse().getContentAsString().contains("\"topic\":\"content\""));
        } finally { events.close(); }
    }
}
