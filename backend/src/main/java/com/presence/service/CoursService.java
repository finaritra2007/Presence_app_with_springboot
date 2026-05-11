package com.presence.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.presence.dto.CoursRequest;
import com.presence.dto.EtudiantDTO;
import com.presence.entity.Cours;
import com.presence.entity.User;
import com.presence.repository.CoursRepository;
import com.presence.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CoursService {

    private final CoursRepository coursRepository;
    private final UserRepository userRepository;

    public Cours creerCours(CoursRequest request, String emailProf) {
        User prof = userRepository.findByEmail(emailProf)
                .orElseThrow(() -> new RuntimeException("Professeur introuvable"));
        Cours cours = Cours.builder()
                .nom(request.getNom())
                .description(request.getDescription())
                .seuilAbsence(request.getSeuilAbsence())
                .professeur(prof)
                .build();
        return coursRepository.save(cours);
    }

    public List<Cours> getMesCours(String emailProf) {
        User prof = userRepository.findByEmail(emailProf)
                .orElseThrow(() -> new RuntimeException("Professeur introuvable"));
        return coursRepository.findByProfesseur(prof);
    }

    public Cours getCours(Long id) {
        return coursRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));
    }

    public Cours modifierCours(Long id, CoursRequest request, String emailProf) {
        Cours cours = coursRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));
        cours.setNom(request.getNom());
        cours.setDescription(request.getDescription());
        cours.setSeuilAbsence(request.getSeuilAbsence());
        return coursRepository.save(cours);
    }

    public void supprimerCours(Long id, String emailProf) {
        Cours cours = coursRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));
        coursRepository.delete(cours);
    }

    public void ajouterEtudiant(Long coursId, String emailEtudiant) {
        Cours cours = coursRepository.findById(coursId)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));
        User etudiant = userRepository.findByEmail(emailEtudiant)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable"));
        if (!cours.getEtudiants().contains(etudiant)) {
            cours.getEtudiants().add(etudiant);
            coursRepository.save(cours);
        }
    }

    public void retirerEtudiant(Long coursId, Long etudiantId) {
        Cours cours = coursRepository.findById(coursId)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));
        cours.getEtudiants().removeIf(e -> e.getId().equals(etudiantId));
        coursRepository.save(cours);
    }

    public List<EtudiantDTO> getEtudiants(Long coursId) {
        Cours cours = coursRepository.findById(coursId)
                .orElseThrow(() -> new RuntimeException("Cours introuvable"));
        return cours.getEtudiants().stream()
                .map(e -> EtudiantDTO.builder()
                        .id(e.getId())
                        .nom(e.getNom())
                        .email(e.getEmail())
                        .build())
                .collect(Collectors.toList());
    }

    public List<Cours> getMesCoursEtudiant(String emailEtudiant) {
        User etudiant = userRepository.findByEmail(emailEtudiant)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable"));
        return coursRepository.findByEtudiantsContaining(etudiant);
    }
}