package com.presence.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.presence.dto.EtudiantDTO;
import com.presence.dto.SeanceResponse;
import com.presence.service.SeanceService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/seances")
@RequiredArgsConstructor
public class SeanceController {

    private final SeanceService seanceService;

    @PostMapping("/cours/{coursId}/ouvrir")
    public ResponseEntity<?> ouvrirSeance(
            @PathVariable Long coursId,
            Authentication auth) {
        try {
            return ResponseEntity.ok(seanceService.ouvrirSeance(coursId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSeanceById(
            @PathVariable Long id,
            Authentication auth) {
        try {
            return ResponseEntity.ok(seanceService.getSeanceById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/cloturer")
    public ResponseEntity<?> cloturerSeance(
            @PathVariable Long id,
            Authentication auth) {
        try {
            return ResponseEntity.ok(seanceService.cloturerSeance(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/cours/{coursId}")
    public ResponseEntity<?> getSeancesByCours(
            @PathVariable Long coursId,
            Authentication auth) {
        try {
            return ResponseEntity.ok(seanceService.getSeancesByCours(coursId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/ouvertes")
    public ResponseEntity<?> getSeancesOuvertes(Authentication auth) {
        try {
            List<SeanceResponse> seances = seanceService.getSeancesOuvertes(auth.getName());
            return ResponseEntity.ok(seances);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}/etudiants-cours")
    public ResponseEntity<?> getEtudiantsDuCours(
            @PathVariable Long id,
            Authentication auth) {
        try {
            List<EtudiantDTO> etudiants = seanceService.getEtudiantsDuCours(id);
            return ResponseEntity.ok(etudiants);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}