package com.luxe.entity;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    private Long id;
    private String name;
    private String email;
    private String password;
    private Role role = Role.USER;
    private String phone;
    private String address;
    private LocalDateTime createdAt;

    public enum Role {
        USER, ADMIN
    }
}