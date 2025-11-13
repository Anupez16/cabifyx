package com.cabifyx.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger/OpenAPI configuration for API documentation
 * 
 * Access Swagger UI at: http://localhost:8080/api/swagger-ui.html
 * Access API Docs at: http://localhost:8080/api/v3/api-docs
 * 
 * Features:
 * - Interactive API documentation
 * - Try out APIs directly from browser
 * - JWT authentication support
 * - Request/Response examples
 */
@Configuration
public class SwaggerConfig {

    /**
     * Configure OpenAPI documentation
     */
    @Bean
    public OpenAPI customOpenAPI() {
        final String securitySchemeName = "bearerAuth";
        
        return new OpenAPI()
                // API Information
                .info(new Info()
                        .title("CabifyX API")
                        .version("1.0.0")
                        .description("REST API for CabifyX - Cab Hailing and Sharing Platform\n\n"
                                + "## Features:\n"
                                + "- 🔐 JWT Authentication\n"
                                + "- 🚗 Cab Hailing (Private rides)\n"
                                + "- 🤝 Cab Sharing (Shared rides with fare splitting)\n"
                                + "- 💬 Real-time Chat (WebSocket)\n"
                                + "- 💳 Payment Processing\n"
                                + "- 📊 Admin Dashboard\n\n"
                                + "## Authentication:\n"
                                + "1. Register/Login via `/auth/register` or `/auth/login`\n"
                                + "2. Copy the JWT token from response\n"
                                + "3. Click 'Authorize' button (🔓) at top right\n"
                                + "4. Enter: `Bearer YOUR_TOKEN`\n"
                                + "5. Click 'Authorize' and 'Close'\n"
                                + "6. Now you can access protected endpoints!")
                        .contact(new Contact()
                                .name("CabifyX Team")
                                .email("support@cabifyx.com")
                                .url("https://cabifyx.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                
                // Add JWT Security globally
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                
                // Define JWT Security Scheme
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Enter JWT token (you'll get it after login)\n\n"
                                                + "Example: Bearer eyJhbGciOiJIUzUxMiJ9...")));
    }
}