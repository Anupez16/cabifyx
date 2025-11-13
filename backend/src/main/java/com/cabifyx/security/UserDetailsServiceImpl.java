package com.cabifyx.security;

import com.cabifyx.entity.User;
import com.cabifyx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Collections;

/**
 * Custom UserDetailsService implementation
 * 
 * Spring Security uses this service to load user data during authentication
 * 
 * Flow:
 * 1. User submits login credentials
 * 2. Spring Security calls loadUserByUsername()
 * 3. Load user from database by email
 * 4. Convert to Spring Security UserDetails object
 * 5. Spring Security validates password
 * 6. If valid, authentication succeeds
 * 
 * UserDetails contains:
 * - Username (email)
 * - Password (encrypted)
 * - Authorities (roles)
 */
@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    /**
     * Load user by username (email in our case)
     * Called by Spring Security during authentication
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Find user by email
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        // Convert to Spring Security UserDetails
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                getAuthorities(user)
        );
    }

    /**
     * Convert user role to Spring Security authorities
     * Format: ROLE_{ROLE_NAME}
     * 
     * Examples:
     * - USER -> ROLE_USER
     * - DRIVER -> ROLE_DRIVER
     * - ADMIN -> ROLE_ADMIN
     */
    private Collection<? extends GrantedAuthority> getAuthorities(User user) {
        return Collections.singletonList(
                new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
        );
    }
}