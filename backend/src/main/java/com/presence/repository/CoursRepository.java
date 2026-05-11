package com.presence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.presence.entity.Cours;
import com.presence.entity.User;

@Repository
public interface CoursRepository extends JpaRepository<Cours, Long> {

    List<Cours> findByProfesseur(User professeur);

    List<Cours> findByEtudiantsContaining(User etudiant);
}