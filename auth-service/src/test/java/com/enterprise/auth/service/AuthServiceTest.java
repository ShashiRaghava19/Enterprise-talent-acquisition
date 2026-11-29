package com.enterprise.auth.service;

import com.enterprise.auth.dto.AuthResponse;
import com.enterprise.auth.dto.LoginRequest;
import com.enterprise.auth.dto.RegisterRequest;
import com.enterprise.auth.entity.Role;
import com.enterprise.auth.entity.User;
import com.enterprise.auth.exception.ResourceNotFoundException;
import com.enterprise.auth.exception.UserAlreadyExistsException;
import com.enterprise.auth.repository.UserRepository;
import com.enterprise.auth.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("John Doe", "john@example.com", "encodedPassword123", Role.RECRUITER, "Engineering");
        sampleUser.setId(1L);
    }

    @Test
    @DisplayName("Successful registration saves user and returns token")
    void testRegisterSuccess() {
        RegisterRequest req = new RegisterRequest();
        req.setName("John Doe");
        req.setEmail("john@example.com");
        req.setPassword("rawPassword123");
        req.setRole(Role.RECRUITER);
        req.setDepartment("Engineering");

        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(passwordEncoder.encode("rawPassword123")).thenReturn("encodedPassword123");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtTokenProvider.generateToken(sampleUser)).thenReturn("mock.jwt.token");

        AuthResponse response = authService.register(req);

        assertNotNull(response);
        assertEquals("mock.jwt.token", response.getToken());
        assertEquals("john@example.com", response.getUser().getEmail());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Registration with duplicate email throws UserAlreadyExistsException (409)")
    void testRegisterDuplicateEmail() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("john@example.com");
        req.setPassword("password123");

        when(userRepository.existsByEmail("john@example.com")).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Successful login returns valid token")
    void testLoginSuccess() {
        LoginRequest req = new LoginRequest();
        req.setEmail("john@example.com");
        req.setPassword("correctPassword");

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("correctPassword", sampleUser.getPassword())).thenReturn(true);
        when(jwtTokenProvider.generateToken(sampleUser)).thenReturn("valid.jwt.token");

        AuthResponse response = authService.login(req);

        assertNotNull(response);
        assertEquals("valid.jwt.token", response.getToken());
        assertEquals("john@example.com", response.getUser().getEmail());
    }

    @Test
    @DisplayName("Login with incorrect password throws BadCredentialsException (401)")
    void testLoginWrongPassword() {
        LoginRequest req = new LoginRequest();
        req.setEmail("john@example.com");
        req.setPassword("wrongPassword");

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("wrongPassword", sampleUser.getPassword())).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> authService.login(req));
        verify(jwtTokenProvider, never()).generateToken(any());
    }

    @Test
    @DisplayName("Login with non-existent email throws BadCredentialsException (401)")
    void testLoginUnknownEmail() {
        LoginRequest req = new LoginRequest();
        req.setEmail("nonexistent@example.com");
        req.setPassword("password123");

        when(userRepository.findByEmail("nonexistent@example.com")).thenReturn(Optional.empty());

        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }

    @Test
    @DisplayName("Get user by non-existent ID throws ResourceNotFoundException (404)")
    void testGetUserByIdNotFound() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> authService.getUserById(999L));
    }
}
