// package com.cabifyx;

// import org.springframework.boot.SpringApplication;
// import org.springframework.boot.autoconfigure.SpringBootApplication;
// import org.springframework.scheduling.annotation.EnableAsync;

// /**
//  * Main Spring Boot Application for CabifyX Platform
//  * 
//  * Features:
//  * - Cab Hailing (Private rides)
//  * - Cab Sharing (Shared rides with fare splitting)
//  * - Real-time Chat (WebSocket)
//  * - JWT Authentication
//  * - Payment Processing
//  * 
//  * @EnableAsync - Enables asynchronous processing for driver assignment
//  */
// @SpringBootApplication
// @EnableAsync
// public class CabifyxApplication {

//     public static void main(String[] args) {
//         SpringApplication.run(CabifyxApplication.class, args);
        
//         System.out.println("\n==============================================");
//         System.out.println("🚕 CabifyX Backend Started Successfully!");
//         System.out.println("==============================================");
//         System.out.println("📄 Swagger UI: http://localhost:8080/api/swagger-ui.html");
//         System.out.println("📚 API Docs: http://localhost:8080/api/v3/api-docs");
//         System.out.println("🔌 WebSocket: ws://localhost:8080/api/ws");
//         System.out.println("⚡ Base URL: http://localhost:8080/api");
//         System.out.println("==============================================\n");
//     }
// }





















package com.cabifyx;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@EnableAsync
@EntityScan(basePackages = "com.cabifyx.entity")
@EnableJpaRepositories(basePackages = "com.cabifyx.repository")
@ComponentScan(basePackages = "com.cabifyx")
public class CabifyxApplication {

    public static void main(String[] args) {
        SpringApplication.run(CabifyxApplication.class, args);

        System.out.println("\n==============================================");
        System.out.println("🚕 CabifyX Backend Started Successfully!");
        System.out.println("==============================================");
        System.out.println("📄 Swagger UI: http://localhost:8080/api/swagger-ui.html");
        System.out.println("📚 API Docs: http://localhost:8080/api/v3/api-docs");
        System.out.println("🔌 WebSocket: ws://localhost:8080/api/ws");
        System.out.println("⚡ Base URL: http://localhost:8080/api");
        System.out.println("==============================================\n");
    }
}
