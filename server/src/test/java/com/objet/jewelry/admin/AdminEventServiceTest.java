package com.objet.jewelry.admin;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.AbstractPlatformTransactionManager;
import org.springframework.transaction.support.DefaultTransactionStatus;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

class AdminEventServiceTest {
    private static TransactionTemplate transactions() {
        return new TransactionTemplate(new AbstractPlatformTransactionManager() {
            @Override protected Object doGetTransaction() { return new Object(); }
            @Override protected void doBegin(Object transaction, TransactionDefinition definition) { }
            @Override protected void doCommit(DefaultTransactionStatus status) { }
            @Override protected void doRollback(DefaultTransactionStatus status) { }
        });
    }

    @Test
    void twoAdminsReceiveChangesOnlyAfterCommit() throws Exception {
        AdminEventService events = new AdminEventService();
        try {
            SseEmitter first = events.subscribe(mock(SseEmitter.class));
            SseEmitter second = events.subscribe(mock(SseEmitter.class));
            clearInvocations(first, second); // Initial ready message.
            transactions().executeWithoutResult(status -> {
                events.publishAfterCommit("orders");
                verifyNoInteractions(first, second);
            });
            verify(first).send(any(SseEmitter.SseEventBuilder.class));
            verify(second).send(any(SseEmitter.SseEventBuilder.class));
        } finally { events.close(); }
    }

    @Test
    void rollbackDoesNotNotifyEitherAdmin() {
        AdminEventService events = new AdminEventService();
        try {
            SseEmitter first = events.subscribe(mock(SseEmitter.class));
            SseEmitter second = events.subscribe(mock(SseEmitter.class));
            clearInvocations(first, second);
            transactions().executeWithoutResult(status -> {
                events.publishAfterCommit("inventory");
                status.setRollbackOnly();
            });
            verifyNoInteractions(first, second);
        } finally { events.close(); }
    }

    @Test
    void disconnectedClientDoesNotPreventAnotherAdminReceivingChanges() throws Exception {
        AdminEventService events = new AdminEventService();
        try {
            SseEmitter first = events.subscribe(mock(SseEmitter.class));
            SseEmitter second = events.subscribe(mock(SseEmitter.class));
            clearInvocations(first, second);
            doThrow(new java.io.IOException("closed")).when(first).send(any(SseEmitter.SseEventBuilder.class));
            events.publishAfterCommit("content");
            verify(second).send(any(SseEmitter.SseEventBuilder.class));
            verify(first).complete();
        } finally { events.close(); }
    }
}
