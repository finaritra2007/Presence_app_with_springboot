package com.presence.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.presence.dto.LoginRequest;
import com.presence.dto.RegisterRequest;
import com.presence.enums.StatutCompte;
import com.presence.repository.UserRepository;
import com.presence.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    // ── Auth publique ─────────────────────────────────────────────────────────

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            return ResponseEntity.ok(authService.register(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ── Paramètres utilisateur ────────────────────────────────────────────────
    // Le principal est un String (email) injecté par JwtFilter

    @PutMapping("/settings/profil")
    public ResponseEntity<?> updateProfil(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal String email) {
        try {
            Long userId = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"))
                    .getId();

            return ResponseEntity.ok(authService.updateProfil(
                userId,
                body.get("nom"),
                body.get("email")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/settings/password")
    public ResponseEntity<?> updatePassword(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal String email) {
        try {
            Long userId = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"))
                    .getId();

            authService.updatePassword(
                userId,
                body.get("ancienMdp"),
                body.get("nouveauMdp")
            );
            return ResponseEntity.ok(Map.of("message", "Mot de passe mis à jour avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ── Admin — liste users ───────────────────────────────────────────────────

    @GetMapping("/admin/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            return ResponseEntity.ok(authService.getAllUsers());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ── Admin — validation profs ──────────────────────────────────────────────

    @GetMapping("/admin/profs/en-attente")
    public ResponseEntity<?> getProfsEnAttente() {
        try {
            return ResponseEntity.ok(authService.getProfsEnAttente());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/admin/profs/{id}/valider")
    public ResponseEntity<?> validerProf(@PathVariable Long id) {
        try {
            authService.validerProf(id);
            return ResponseEntity.ok(Map.of("message", "Compte validé avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/admin/profs/{id}/rejeter")
    public ResponseEntity<?> rejeterProf(@PathVariable Long id) {
        try {
            authService.rejeterProf(id);
            return ResponseEntity.ok(Map.of("message", "Compte rejeté"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ── Admin — activer / désactiver ──────────────────────────────────────────

    @PutMapping("/admin/users/{id}/statut")
    public ResponseEntity<?> changerStatut(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            StatutCompte statut = StatutCompte.valueOf(body.get("statut"));
            authService.changerStatut(id, statut);
            return ResponseEntity.ok(Map.of("message", "Statut mis à jour"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Statut invalide. Valeurs acceptées : ACTIF, REJETE"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}