package com.presence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.presence.entity.Cours;
import com.presence.entity.DemandeInscription;
import com.presence.entity.User;
import com.presence.enums.StatutDemande;

@Repository
public interface DemandeRepository extends JpaRepository<DemandeInscription, Long> {
    List<DemandeInscription> findByCours(Cours cours);
    List<DemandeInscription> findByEtudiant(User etudiant);
    List<DemandeInscription> findByCoursAndStatut(Cours cours, StatutDemande statut);
    Optional<DemandeInscription> findByEtudiantAndCours(User etudiant, Cours cours);
    boolean existsByEtudiantAndCours(User etudiant, Cours cours);
}