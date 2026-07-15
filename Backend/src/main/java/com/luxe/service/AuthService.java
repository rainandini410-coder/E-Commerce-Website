package com.luxe.service;

import com.luxe.dto.AuthResponse;
import com.luxe.dto.LoginRequest;
import com.luxe.dto.RegisterRequest;

public interface AuthService {

    AuthResponse login(LoginRequest request);

    AuthResponse register(RegisterRequest request);
}