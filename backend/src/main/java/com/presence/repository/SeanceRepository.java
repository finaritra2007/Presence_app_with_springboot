package com.presence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.presence.entity.Cours;
import com.presence.entity.Seance;

@Repository
public interface SeanceRepository extends JpaRepository<Seance, Long> {
    List<Seance> findByCours(Cours cours);
    Optional<Seance> findByTokenQr(String tokenQr);
}