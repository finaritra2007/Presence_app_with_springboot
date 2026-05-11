package com.presence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.presence.entity.Presence;
import com.presence.entity.Seance;
import com.presence.entity.User;

@Repository
public interface PresenceRepository extends JpaRepository<Presence, Long> {

    List<Presence> findBySeance(Seance seance);

    long countBySeance(Seance seance);

    boolean existsBySeanceAndEtudiant(Seance seance, User etudiant);

    @Query("SELECT COUNT(s) FROM Seance s WHERE s.cours.id = :coursId AND s.ouverte = false")
    long countSeancesTerminees(@Param("coursId") Long coursId);

    @Query("SELECT COUNT(p) FROM Presence p WHERE p.etudiant = :etudiant AND p.seance.cours.id = :coursId")
    long countPresencesByEtudiantAndCours(@Param("etudiant") User etudiant, @Param("coursId") Long coursId);
}