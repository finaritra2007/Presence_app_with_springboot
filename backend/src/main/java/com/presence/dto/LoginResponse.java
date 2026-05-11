package com.presence.dto;

import com.presence.enums.Role;
import com.presence.enums.StatutCompte;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private String nom;
    private String email;
    private Role role;
    private Long id;
    private StatutCompte statut;
}