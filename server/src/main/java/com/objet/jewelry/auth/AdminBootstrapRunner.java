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
        if (users.count() > 0) {
            return;
        }
        String email = authProps.normalizeEmail(authProps.getBootstrapAdminId());
        AppUser admin = new AppUser(UUID.randomUUID(), email, "Admin", UserRole.ADMIN);
        Instant now = Instant.now();
        admin.setPasswordHash(passwords.encode(authProps.getBootstrapAdminPassword()));
        admin.setAgreedTermsAt(now);
        admin.setAgreedPrivacyAt(now);
        admin.setAgreedThirdPartyAt(now);
        users.save(admin);
        log.info("Empty app_users — created ADMIN {}", email);
    }
}
