package com.cabifyx.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * JWT Configuration class
 * 
 * NOTE: This is an OPTIONAL placeholder file.
 * JWT configuration is already handled in application.yml and JwtTokenProvider.
 * 
 * You can use this class if you want to add additional JWT-related 
 * configurations or utility methods in the future.
 * 
 * Current JWT settings are in application.yml:
 * - jwt.secret
 * - jwt.expiration
 * - jwt.refresh-expiration
 */
@Configuration
public class JwtConfig {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expiration}")
    private Long jwtExpiration;

    @Value("${jwt.refresh-expiration}")
    private Long refreshExpiration;

    /**
     * Get JWT secret key
     */
    public String getJwtSecret() {
        return jwtSecret;
    }

    /**
     * Get JWT expiration time in milliseconds
     */
    public Long getJwtExpiration() {
        return jwtExpiration;
    }

    /**
     * Get refresh token expiration time in milliseconds
     */
    public Long getRefreshExpiration() {
        return refreshExpiration;
    }

    /**
     * Get JWT expiration in seconds
     */
    public Long getJwtExpirationInSeconds() {
        return jwtExpiration / 1000;
    }

    /**
     * Get JWT expiration in hours
     */
    public Long getJwtExpirationInHours() {
        return jwtExpiration / (1000 * 60 * 60);
    }
}