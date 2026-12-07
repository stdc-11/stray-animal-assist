package com.strayassist.backend.common;

import java.time.Duration;

import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// Serves the animal photos that ship with the app (src/main/resources/photos/) at
// /api/photos/<file>, for example /api/photos/bada-bing.jpg. Under /api so the frontend's
// proxy already forwards it. Only this folder is served: uploads/private/ (ID, home and
// stray report photos) has no URL.
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/api/photos/**")
                .addResourceLocations("classpath:/photos/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePublic());
    }
}
