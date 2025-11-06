package com.helpdesk.backend.security.services;

import com.helpdesk.backend.model.User;
import com.helpdesk.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    @Autowired
    UserRepository userRepository;

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
        System.out.println("=== USER LOOKUP ===");
        System.out.println("Looking up user: " + usernameOrEmail);
        
        User user = userRepository.findByUsername(usernameOrEmail)
                .or(() -> userRepository.findByEmail(usernameOrEmail))
                .orElseThrow(() -> {
                    System.out.println("User not found: " + usernameOrEmail);
                    return new UsernameNotFoundException("User Not Found with username or email: " + usernameOrEmail);
                });

        System.out.println("Found user: " + user.getUsername() + " with role: " + user.getRole());
        System.out.println("Stored password hash: " + user.getPassword());
        System.out.println("Password hash length: " + user.getPassword().length());
        return UserDetailsImpl.build(user);
    }
}
