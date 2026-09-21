package com.objet.jewelry.auth;

import com.objet.jewelry.config.AuthProperties;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(2)
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final AppUserRepository users;
    private final AuthProperties authProps;
    private final PasswordEncoder passwords;

    public AdminBootstrapRunner(
            AppUserRepository users,
            AuthProperties authProps,
            PasswordEncoder passwords
    ) {
        this.users = users;
        this.authProps = authProps;
        this.passwords = passwords;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        createIfConfigured(authProps.getBootstrapAdminId(), authProps.getBootstrapAdminPassword(), "Admin");
        createIfConfigured(authProps.getBootstrapAdmin2Id(), authProps.getBootstrapAdmin2Password(), "Admin 2");
    }

    private void createIfConfigured(String id, String password, String name) {
        if (id == null || id.isBlank() || password == null || password.isBlank()) return;
        if (password.length() < 12) {
            log.warn("Bootstrap admin skipped: use an explicit password of at least 12 characters");
            return;
        }
        String email = authProps.normalizeEmail(id);
        // Existing account passwords and roles are never silently overwritten.
        if (users.existsByEmailIgnoreCase(email)) return;
        AppUser admin = new AppUser(UUID.randomUUID(), email, name, UserRole.ADMIN);
        admin.setPasswordHash(passwords.encode(password));
        users.save(admin);
        log.info("Created configured administrator account");
    }
}
