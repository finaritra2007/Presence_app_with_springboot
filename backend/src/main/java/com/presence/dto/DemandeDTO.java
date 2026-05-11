package com.presence.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DemandeDTO {
    private Long id;
    private Long coursId;
    private String coursNom;
    private Long etudiantId;
    private String etudiantNom;
    private String etudiantEmail;
    private String statut;
    private String dateDemande;
}