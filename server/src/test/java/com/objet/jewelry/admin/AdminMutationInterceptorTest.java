package com.objet.jewelry.admin;

import static org.mockito.Mockito.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class AdminMutationInterceptorTest {
    @Test
    void successfulMutationsPublishButReadsAndFailuresDoNot() {
        AdminEventService events = mock(AdminEventService.class);
        AdminMutationInterceptor interceptor = new AdminMutationInterceptor(events);
        interceptor.afterCompletion(new MockHttpServletRequest("PUT", "/api/admin/inventory/4"), new MockHttpServletResponse(), new Object(), null);
        verify(events).publishAfterCommit("inventory");
        clearInvocations(events);
        interceptor.afterCompletion(new MockHttpServletRequest("GET", "/api/admin/inventory"), new MockHttpServletResponse(), new Object(), null);
        MockHttpServletResponse conflict = new MockHttpServletResponse();
        conflict.setStatus(409);
        interceptor.afterCompletion(new MockHttpServletRequest("POST", "/api/orders"), conflict, new Object(), null);
        interceptor.afterCompletion(new MockHttpServletRequest("PUT", "/api/admin/content/settings"), new MockHttpServletResponse(), new Object(), new RuntimeException("rollback"));
        verifyNoInteractions(events);
    }
}
