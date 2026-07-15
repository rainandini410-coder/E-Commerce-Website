package com.luxe.service.impl;

import com.luxe.db.dao.Userdao;
import com.luxe.dto.AuthResponse;
import com.luxe.dto.LoginRequest;
import com.luxe.dto.RegisterRequest;
import com.luxe.entity.User;
import com.luxe.security.JwtService;
import com.luxe.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final Userdao userdao;          // JDBC — not JPA
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getEmail(), request.getPassword())
        );

        User user = userdao.findByEmail(request.getEmail());
        if (user == null) throw new RuntimeException("User not found");

        String token = jwtService.generateToken(
            user.getEmail(), user.getRole().name());

        return new AuthResponse(
            token, user.getName(), user.getEmail(), user.getRole().name());
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userdao.emailExists(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(User.Role.USER);

        userdao.insertUser(user);

        String token = jwtService.generateToken(
            user.getEmail(), user.getRole().name());

        return new AuthResponse(
            token, user.getName(), user.getEmail(), user.getRole().name());
    }
}