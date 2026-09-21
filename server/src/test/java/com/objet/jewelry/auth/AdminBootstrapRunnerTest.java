package com.objet.jewelry.auth;

import com.objet.jewelry.config.AuthProperties;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminBootstrapRunnerTest {
    @Test void createsTwoIndependentAdminsOnlyWithExplicitStrongPasswords() {
        var users = mock(AppUserRepository.class);
        var passwords = mock(PasswordEncoder.class);
        var props = new AuthProperties();
        props.setBootstrapAdminId("first"); props.setBootstrapAdminPassword("first-long-test-password");
        props.setBootstrapAdmin2Id("second"); props.setBootstrapAdmin2Password("second-long-test-password");
        when(passwords.encode(anyString())).thenReturn("test-hash");
        new AdminBootstrapRunner(users, props, passwords).run(null);
        var created = ArgumentCaptor.forClass(AppUser.class);
        verify(users, times(2)).save(created.capture());
        assertThat(created.getAllValues()).extracting(AppUser::getEmail).containsExactly("first@marcob.studio", "second@marcob.studio");
        assertThat(created.getAllValues()).extracting(AppUser::getRole).containsOnly(UserRole.ADMIN);
    }

    @Test void defaultsDoNotCreateAnAdminAndExistingUserIsNeverPromoted() {
        var users = mock(AppUserRepository.class);
        var passwords = mock(PasswordEncoder.class);
        var props = new AuthProperties();
        new AdminBootstrapRunner(users, props, passwords).run(null);
        verify(users, never()).save(any());
        props.setBootstrapAdminPassword("strong-test-password");
        when(users.existsByEmailIgnoreCase(anyString())).thenReturn(true);
        new AdminBootstrapRunner(users, props, passwords).run(null);
        verify(users, never()).save(any());
    }
}
