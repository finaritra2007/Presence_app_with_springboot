package com.presence.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.presence.dto.EtudiantDTO;
import com.presence.dto.SeanceResponse;
import com.presence.entity.Cours;
import com.presence.entity.Seance;
import com.presence.entity.User;
import com.presence.repository.CoursRepository;
import com.presence.repository.PresenceRepository;
import com.presence.repository.SeanceRepository;
import com.presence.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class SeanceService {

    private final SeanceRepository seanceRepository;
    private final CoursRepository coursRepository;
    private final PresenceRepository presenceRepository;
    private final UserRepository userRepository;
    private final QrService qrService;
    private final IaService iaService;

    public SeanceResponse ouvrirSeance(Long coursId) {
        Cours cours = coursRepository.findById(coursId)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));

        String token = UUID.randomUUID().toString();
        LocalDateTime expiration = LocalDateTime.now().plusMinutes(15);
        String urlQr = "http://192.168.43.149:5173/scan?token=" + token;
        String qrBase64 = qrService.genererQrBase64(urlQr, 300, 300);

        Seance seance = Seance.builder()
                .cours(cours)
                .dateHeureDebut(LocalDateTime.now())
                .tokenQr(token)
                .expirationToken(expiration)
                .ouverte(true)
                .build();

        seanceRepository.save(seance);

        long nbInscrits = cours.getEtudiants().size();

        return SeanceResponse.builder()
                .id(seance.getId())
                .coursId(cours.getId())
                .coursNom(cours.getNom())
                .dateHeureDebut(seance.getDateHeureDebut())
                .dateHeureFin(seance.getDateHeureFin())
                .tokenQr(token)
                .qrCodeBase64(qrBase64)
                .expirationToken(expiration)
                .ouverte(true)
                .rapportIa(null)
                .nbPresents(0)
                .nbAbsents(nbInscrits)
                .build();
    }

    public SeanceResponse getSeanceById(Long seanceId) {
        Seance seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        Cours cours = seance.getCours();
        long nbPresents = presenceRepository.countBySeance(seance);
        long nbAbsents = cours.getEtudiants().size() - nbPresents;

        String qrBase64 = null;
        if (seance.isOuverte() &&
            seance.getExpirationToken() != null &&
            seance.getExpirationToken().isAfter(LocalDateTime.now())) {
            String urlQr = "http://192.168.43.149:5173/scan?token="
                    + seance.getTokenQr();
            qrBase64 = qrService.genererQrBase64(urlQr, 300, 300);
        }

        return SeanceResponse.builder()
                .id(seance.getId())
                .coursId(cours.getId())
                .coursNom(cours.getNom())
                .dateHeureDebut(seance.getDateHeureDebut())
                .dateHeureFin(seance.getDateHeureFin())
                .tokenQr(seance.getTokenQr())
                .qrCodeBase64(qrBase64)
                .expirationToken(seance.getExpirationToken())
                .ouverte(seance.isOuverte())
                .rapportIa(seance.getRapportIa())
                .nbPresents(nbPresents)
                .nbAbsents(nbAbsents)
                .build();
    }

    public SeanceResponse cloturerSeance(Long seanceId) {
        Seance seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        seance.setOuverte(false);
        seance.setDateHeureFin(LocalDateTime.now());

        Cours cours = seance.getCours();
        long nbPresents = presenceRepository.countBySeance(seance);
        long nbInscrits = cours.getEtudiants().size();
        long nbAbsents = nbInscrits - nbPresents;

        // ✅ Vrais noms des présents
        List<String> nomsPresents = presenceRepository
                .findBySeance(seance)
                .stream()
                .map(p -> p.getEtudiant().getNom())
                .collect(Collectors.toList());

        // ✅ Vrais noms des absents
        List<String> nomsAbsents = cours.getEtudiants()
                .stream()
                .filter(e -> nomsPresents.stream()
                        .noneMatch(nom -> nom.equals(e.getNom())))
                .map(User::getNom)
                .collect(Collectors.toList());

        // ✅ Rapport avec vrais noms
        String rapport = iaService.genererRapportSeance(
                (int) nbPresents,
                (int) nbAbsents,
                cours.getNom(),
                nomsPresents,
                nomsAbsents);

        seance.setRapportIa(rapport);
        seanceRepository.save(seance);

        return SeanceResponse.builder()
                .id(seance.getId())
                .coursId(cours.getId())
                .coursNom(cours.getNom())
                .dateHeureDebut(seance.getDateHeureDebut())
                .dateHeureFin(seance.getDateHeureFin())
                .tokenQr(seance.getTokenQr())
                .qrCodeBase64(null)
                .expirationToken(seance.getExpirationToken())
                .ouverte(false)
                .rapportIa(rapport)
                .nbPresents(nbPresents)
                .nbAbsents(nbAbsents)
                .build();
    }

    public List<SeanceResponse> getSeancesByCours(Long coursId) {
        Cours cours = coursRepository.findById(coursId)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));

        return seanceRepository.findByCours(cours)
                .stream()
                .map(s -> SeanceResponse.builder()
                        .id(s.getId())
                        .coursId(cours.getId())
                        .coursNom(cours.getNom())
                        .dateHeureDebut(s.getDateHeureDebut())
                        .dateHeureFin(s.getDateHeureFin())
                        .tokenQr(s.getTokenQr())
                        .qrCodeBase64(null)
                        .expirationToken(s.getExpirationToken())
                        .ouverte(s.isOuverte())
                        .rapportIa(s.getRapportIa())
                        .nbPresents(presenceRepository.countBySeance(s))
                        .nbAbsents(cours.getEtudiants().size()
                                - presenceRepository.countBySeance(s))
                        .build())
                .collect(Collectors.toList());
    }

    public List<SeanceResponse> getSeancesOuvertes(String emailProf) {
        User prof = userRepository.findByEmail(emailProf)
                .orElseThrow(() -> new RuntimeException("Professeur introuvable"));

        List<Cours> mesCours = coursRepository.findByProfesseur(prof);

        return mesCours.stream()
                .flatMap(c -> seanceRepository.findByCours(c).stream())
                .filter(Seance::isOuverte)
                .map(s -> SeanceResponse.builder()
                        .id(s.getId())
                        .coursId(s.getCours().getId())
                        .coursNom(s.getCours().getNom())
                        .dateHeureDebut(s.getDateHeureDebut())
                        .dateHeureFin(s.getDateHeureFin())
                        .tokenQr(s.getTokenQr())
                        .qrCodeBase64(null)
                        .expirationToken(s.getExpirationToken())
                        .ouverte(true)
                        .rapportIa(null)
                        .nbPresents(presenceRepository.countBySeance(s))
                        .nbAbsents(s.getCours().getEtudiants().size()
                                - presenceRepository.countBySeance(s))
                        .build())
                .collect(Collectors.toList());
    }

    public List<EtudiantDTO> getEtudiantsDuCours(Long seanceId) {
        Seance seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        return seance.getCours().getEtudiants().stream()
                .map(e -> EtudiantDTO.builder()
                        .id(e.getId())
                        .nom(e.getNom())
                        .email(e.getEmail())
                        .build())
                .collect(Collectors.toList());
    }

    public List<EtudiantDTO> getTousEtudiants() {
        return userRepository
                .findByRole(com.presence.enums.Role.ETUDIANT)
                .stream()
                .map(e -> EtudiantDTO.builder()
                        .id(e.getId())
                        .nom(e.getNom())
                        .email(e.getEmail())
                        .build())
                .collect(Collectors.toList());
    }
}