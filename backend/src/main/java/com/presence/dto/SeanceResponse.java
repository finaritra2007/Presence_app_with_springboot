package com.presence.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeanceResponse {

    private Long id;
    private Long coursId;
    private String coursNom;
    private LocalDateTime dateHeureDebut;
    private LocalDateTime dateHeureFin;
    private String tokenQr;
    private String qrCodeBase64;
    private LocalDateTime expirationToken;
    private boolean ouverte;
    private String rapportIa;
    private long nbPresents;
    private long nbAbsents;
}