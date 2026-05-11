package com.presence.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PresenceResponse {
    private Long id;
    private Long etudiantId;
    private String etudiantNom;
    private String etudiantEmail;
    private Long seanceId;
    private String timestamp;
    private String mode;
    private boolean justifiee;
}