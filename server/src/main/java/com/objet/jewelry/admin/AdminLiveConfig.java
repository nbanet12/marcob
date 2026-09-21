package com.objet.jewelry.admin;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class AdminLiveConfig implements WebMvcConfigurer {
    private final AdminMutationInterceptor mutations;
    public AdminLiveConfig(AdminMutationInterceptor mutations) { this.mutations = mutations; }
    @Override public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(mutations).addPathPatterns("/api/**");
    }
}
