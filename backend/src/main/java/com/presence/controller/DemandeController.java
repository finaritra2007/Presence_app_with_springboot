package com.presence.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.presence.service.DemandeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/demandes")
@RequiredArgsConstructor
public class DemandeController {

    private final DemandeService demandeService;

    @GetMapping("/cours-disponibles")
    public ResponseEntity<?> getCoursDisponibles(Authentication auth) {
        try {
            return ResponseEntity.ok(
                demandeService.getTousLesCours(auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/cours/{coursId}")
    public ResponseEntity<?> demanderInscription(
            @PathVariable Long coursId,
            Authentication auth) {
        try {
            return ResponseEntity.ok(
                demandeService.demanderInscription(coursId, auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/en-attente")
    public ResponseEntity<?> getDemandesEnAttente(Authentication auth) {
        try {
            return ResponseEntity.ok(
                demandeService.getDemandesEnAttente(auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{demandeId}/accepter")
    public ResponseEntity<?> accepter(
            @PathVariable Long demandeId,
            Authentication auth) {
        try {
            return ResponseEntity.ok(
                demandeService.traiterDemande(demandeId, true, auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{demandeId}/refuser")
    public ResponseEntity<?> refuser(
            @PathVariable Long demandeId,
            Authentication auth) {
        try {
            return ResponseEntity.ok(
                demandeService.traiterDemande(demandeId, false, auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }
}