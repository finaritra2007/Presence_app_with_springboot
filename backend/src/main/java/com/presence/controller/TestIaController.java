package com.presence.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.presence.service.IaService;
import com.presence.service.MailService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
@Slf4j
public class TestIaController {

    private final IaService iaService;
    private final MailService mailService;

    // ✅ Test rapport séance
    @GetMapping("/gemini")
    public ResponseEntity<String> testerGemini() {
        String resultat = iaService.genererRapportSeance(
                1, 1, "JAVA WEB",
                List.of("HERILIANA Rojo"),
                List.of("RASAMIMANANA Avotriniaina Fanantenana")
        );
        return ResponseEntity.ok(resultat);
    }

    // ✅ Test génération email IA (sans envoi)
    @GetMapping("/email")
    public ResponseEntity<String> testerEmail(
            @RequestParam(defaultValue = "RASAMIMANANA Avotriniaina Fanantenana")
            String nom,
            @RequestParam(defaultValue = "JAVA WEB")
            String cours,
            @RequestParam(defaultValue = "45")
            int taux) {
        String resultat = iaService.genererEmailAlerte(nom, cours, taux);
        return ResponseEntity.ok(resultat);
    }

    // ✅ Test envoi email réel
    @GetMapping("/envoyer-email")
    public ResponseEntity<String> testerEnvoiEmail(
            @RequestParam String destinataire,
            @RequestParam(defaultValue = "RASAMIMANANA Avotriniaina Fanantenana")
            String nom,
            @RequestParam(defaultValue = "JAVA WEB")
            String cours,
            @RequestParam(defaultValue = "45")
            int taux) {

        log.info("=== TEST ENVOI EMAIL ===");
        log.info("Destinataire : {}", destinataire);
        log.info("Nom : {}", nom);
        log.info("Cours : {}", cours);
        log.info("Taux : {}%", taux);

        try {
            // 1. Génère le contenu avec l'IA
            log.info("Génération du contenu avec l'IA...");
            String contenu = iaService.genererEmailAlerte(nom, cours, taux);
            log.info("Contenu généré : {}", contenu);

            // 2. Envoie l'email réel
            log.info("Envoi de l'email...");
            mailService.envoyerEmail(
                    destinataire,
                    "⚠️ Alerte absences — " + cours,
                    contenu);

            log.info("✅ Email envoyé avec succès !");

            return ResponseEntity.ok(
                    "✅ Email envoyé à " + destinataire
                    + " !\n\n--- Contenu ---\n" + contenu);

        } catch (Exception e) {
            log.error("❌ Erreur : {}", e.getMessage(), e);
            return ResponseEntity.ok("❌ Erreur : " + e.getMessage());
        }
    }
}