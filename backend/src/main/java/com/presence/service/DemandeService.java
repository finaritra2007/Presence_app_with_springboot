package com.presence.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.presence.dto.DemandeDTO;
import com.presence.entity.Cours;
import com.presence.entity.DemandeInscription;
import com.presence.entity.User;
import com.presence.enums.StatutDemande;
import com.presence.repository.CoursRepository;
import com.presence.repository.DemandeRepository;
import com.presence.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class DemandeService {

    private final DemandeRepository demandeRepository;
    private final CoursRepository coursRepository;
    private final UserRepository userRepository;

    public List<DemandeDTO> getTousLesCours(String emailEtudiant) {
        User etudiant = userRepository.findByEmail(emailEtudiant)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable"));

        return coursRepository.findAll().stream()
                .filter(c -> !c.getEtudiants().contains(etudiant))
                .map(c -> {
                    boolean dejaDepose = demandeRepository
                            .existsByEtudiantAndCours(etudiant, c);
                    String statut = dejaDepose
                            ? demandeRepository.findByEtudiantAndCours(etudiant, c)
                                .map(d -> d.getStatut().name())
                                .orElse("AUCUNE")
                            : "AUCUNE";
                    return DemandeDTO.builder()
                            .id(c.getId())
                            .coursId(c.getId())
                            .coursNom(c.getNom())
                            .statut(statut)
                            .build();
                })
                .collect(Collectors.toList());
    }

    public DemandeDTO demanderInscription(Long coursId, String emailEtudiant) {
        User etudiant = userRepository.findByEmail(emailEtudiant)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable"));
        Cours cours = coursRepository.findById(coursId)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));

        if (demandeRepository.existsByEtudiantAndCours(etudiant, cours)) {
            throw new RuntimeException("Demande déjà envoyée");
        }

        if (cours.getEtudiants().contains(etudiant)) {
            throw new RuntimeException("Déjà inscrit à ce cours");
        }

        DemandeInscription demande = DemandeInscription.builder()
                .etudiant(etudiant)
                .cours(cours)
                .statut(StatutDemande.EN_ATTENTE)
                .build();

        demandeRepository.save(demande);

        return DemandeDTO.builder()
                .id(demande.getId())
                .coursId(cours.getId())
                .coursNom(cours.getNom())
                .etudiantId(etudiant.getId())
                .etudiantNom(etudiant.getNom())
                .etudiantEmail(etudiant.getEmail())
                .statut(demande.getStatut().name())
                .dateDemande(demande.getDatedemande().toString())
                .build();
    }

    public List<DemandeDTO> getDemandesEnAttente(String emailProf) {
        User prof = userRepository.findByEmail(emailProf)
                .orElseThrow(() -> new RuntimeException("Professeur introuvable"));

        return coursRepository.findByProfesseur(prof).stream()
                .flatMap(c -> demandeRepository
                        .findByCoursAndStatut(c, StatutDemande.EN_ATTENTE).stream())
                .map(d -> DemandeDTO.builder()
                        .id(d.getId())
                        .coursId(d.getCours().getId())
                        .coursNom(d.getCours().getNom())
                        .etudiantId(d.getEtudiant().getId())
                        .etudiantNom(d.getEtudiant().getNom())
                        .etudiantEmail(d.getEtudiant().getEmail())
                        .statut(d.getStatut().name())
                        .dateDemande(d.getDatedemande().toString())
                        .build())
                .collect(Collectors.toList());
    }

    public DemandeDTO traiterDemande(Long demandeId, boolean accepter, String emailProf) {
        DemandeInscription demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande introuvable"));

        if (accepter) {
            demande.setStatut(StatutDemande.ACCEPTEE);
            Cours cours = demande.getCours();
            cours.getEtudiants().add(demande.getEtudiant());
            coursRepository.save(cours);
        } else {
            demande.setStatut(StatutDemande.REFUSEE);
        }

        demandeRepository.save(demande);

        return DemandeDTO.builder()
                .id(demande.getId())
                .coursId(demande.getCours().getId())
                .coursNom(demande.getCours().getNom())
                .etudiantId(demande.getEtudiant().getId())
                .etudiantNom(demande.getEtudiant().getNom())
                .etudiantEmail(demande.getEtudiant().getEmail())
                .statut(demande.getStatut().name())
                .build();
    }
}