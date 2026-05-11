package com.presence.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.presence.dto.CoursRequest;
import com.presence.dto.EtudiantDTO;
import com.presence.service.CoursService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cours")
@RequiredArgsConstructor
public class CoursController {

    private final CoursService coursService;

    @PostMapping
    public ResponseEntity<?> creerCours(
            @Valid @RequestBody CoursRequest request,
            Authentication auth) {
        try {
            return ResponseEntity.ok(coursService.creerCours(request, auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getMesCours(Authentication auth) {
        try {
            return ResponseEntity.ok(coursService.getMesCours(auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCours(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(coursService.getCours(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> modifierCours(
            @PathVariable Long id,
            @Valid @RequestBody CoursRequest request,
            Authentication auth) {
        try {
            return ResponseEntity.ok(coursService.modifierCours(id, request, auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> supprimerCours(
            @PathVariable Long id,
            Authentication auth) {
        try {
            coursService.supprimerCours(id, auth.getName());
            return ResponseEntity.ok(Map.of("message", "Cours supprimé"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/etudiants")
    public ResponseEntity<?> ajouterEtudiant(
            @PathVariable Long id,
            @RequestParam String email,
            Authentication auth) {
        try {
            coursService.ajouterEtudiant(id, email);
            return ResponseEntity.ok(Map.of("message", "Étudiant ajouté"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/etudiants/{etudiantId}")
    public ResponseEntity<?> retirerEtudiant(
            @PathVariable Long id,
            @PathVariable Long etudiantId,
            Authentication auth) {
        try {
            coursService.retirerEtudiant(id, etudiantId);
            return ResponseEntity.ok(Map.of("message", "Étudiant retiré"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}/etudiants")
    public ResponseEntity<?> getEtudiants(@PathVariable Long id) {
        try {
            List<EtudiantDTO> etudiants = coursService.getEtudiants(id);
            return ResponseEntity.ok(etudiants);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/mes-cours-etudiant")
    public ResponseEntity<?> getMesCoursEtudiant(Authentication auth) {
        try {
            return ResponseEntity.ok(coursService.getMesCoursEtudiant(auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}