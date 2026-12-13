package com.objet.jewelry;

import com.objet.jewelry.config.AuthProperties;
import com.objet.jewelry.config.BlobProperties;
import com.objet.jewelry.config.CorsProperties;
import com.objet.jewelry.config.TossProperties;
import com.objet.jewelry.notification.AdminMailProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableConfigurationProperties({
        AuthProperties.class,
        BlobProperties.class,
        CorsProperties.class,
        TossProperties.class,
        AdminMailProperties.class
})
public class JewelryServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(JewelryServerApplication.class, args);
    }
}
