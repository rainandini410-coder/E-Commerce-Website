package com.luxe.controller;

import com.luxe.dto.AuthResponse;
import com.luxe.dto.LoginRequest;
import com.luxe.dto.RegisterRequest;
import com.luxe.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/login
     * Body: { "email": "user@luxe.com", "password": "user123" }
     * Returns: { "token": "eyJ...", "name": "Nandini", "email": "...", "role": "USER" }
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /**
     * POST /api/auth/register
     * Body: { "name": "Nandini Rai", "email": "...", "password": "..." }
     * Returns: AuthResponse with JWT token
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }
}