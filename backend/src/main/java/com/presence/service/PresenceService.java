package com.presence.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.presence.dto.PresenceResponse;
import com.presence.entity.Cours;
import com.presence.entity.Presence;
import com.presence.entity.Seance;
import com.presence.entity.User;
import com.presence.enums.ModePresence;
import com.presence.repository.PresenceRepository;
import com.presence.repository.SeanceRepository;
import com.presence.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PresenceService {

    private final PresenceRepository presenceRepository;
    private final SeanceRepository seanceRepository;
    private final UserRepository userRepository;
    private final MailService mailService;

    public void enregistrerPresenceScan(String token, String emailEtudiant) {
        Seance seance = seanceRepository.findByTokenQr(token)
                .orElseThrow(() -> new RuntimeException("QR code invalide ou expiré"));

        if (!seance.isOuverte()) {
            throw new RuntimeException("La séance est clôturée");
        }

        if (seance.getExpirationToken().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("QR code expiré");
        }

        User etudiant = userRepository.findByEmail(emailEtudiant)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable"));

        // Vérification inscription au cours
        Cours cours = seance.getCours();
        if (!cours.getEtudiants().contains(etudiant)) {
            throw new RuntimeException("Vous n'êtes pas inscrit à ce cours");
        }

        boolean dejaPresent = presenceRepository
                .existsBySeanceAndEtudiant(seance, etudiant);

        if (dejaPresent) {
            throw new RuntimeException("Présence déjà enregistrée");
        }

        Presence presence = Presence.builder()
                .seance(seance)
                .etudiant(etudiant)
                .timestamp(LocalDateTime.now())
                .mode(ModePresence.SCAN)
                .justifiee(false)
                .build();

        presenceRepository.save(presence);
    }

    public void enregistrerPresenceManuelle(Long seanceId, Long etudiantId) {
        Seance seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        User etudiant = userRepository.findById(etudiantId)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable"));

        // Vérification inscription au cours
        Cours cours = seance.getCours();
        if (!cours.getEtudiants().contains(etudiant)) {
            throw new RuntimeException("Étudiant non inscrit à ce cours");
        }

        boolean dejaPresent = presenceRepository
                .existsBySeanceAndEtudiant(seance, etudiant);

        if (dejaPresent) {
            throw new RuntimeException("Présence déjà enregistrée");
        }

        Presence presence = Presence.builder()
                .seance(seance)
                .etudiant(etudiant)
                .timestamp(LocalDateTime.now())
                .mode(ModePresence.MANUEL)
                .justifiee(false)
                .build();

        presenceRepository.save(presence);
    }

    public List<PresenceResponse> getPresencesParSeance(Long seanceId) {
        Seance seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        return presenceRepository.findBySeance(seance)
                .stream()
                .map(p -> PresenceResponse.builder()
                        .id(p.getId())
                        .etudiantId(p.getEtudiant().getId())
                        .etudiantNom(p.getEtudiant().getNom())
                        .etudiantEmail(p.getEtudiant().getEmail())
                        .seanceId(seance.getId())
                        .timestamp(p.getTimestamp().toString())
                        .mode(p.getMode().name())
                        .justifiee(p.isJustifiee())
                        .build())
                .collect(Collectors.toList());
    }
}