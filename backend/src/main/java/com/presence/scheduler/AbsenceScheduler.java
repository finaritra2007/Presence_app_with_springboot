package com.presence.scheduler;

import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.presence.entity.Cours;
import com.presence.entity.User;
import com.presence.repository.CoursRepository;
import com.presence.repository.PresenceRepository;
import com.presence.service.IaService;
import com.presence.service.MailService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class AbsenceScheduler {

    private final CoursRepository coursRepository;
    private final PresenceRepository presenceRepository;
    private final MailService mailService;
    private final IaService iaService;

    @Scheduled(cron = "0 0 8 * * MON")
    public void verifierAbsences() {
        log.info("Scheduler absences démarré...");

        List<Cours> tousCours = coursRepository.findAll();

        for (Cours cours : tousCours) {
            long nbSeances = presenceRepository
                    .countSeancesTerminees(cours.getId());

            if (nbSeances == 0) {
                continue;
            }

            for (User etudiant : cours.getEtudiants()) {
                long nbPresences = presenceRepository
                        .countPresencesByEtudiantAndCours(etudiant, cours.getId());

                int tauxAbsence = (int) ((nbSeances - nbPresences) * 100 / nbSeances);

                if (tauxAbsence > cours.getSeuilAbsence()) {
                    log.info("Alerte : {} - {} - {}% d'absences",
                            etudiant.getNom(), cours.getNom(), tauxAbsence);

                    String contenuEmail = iaService.genererEmailAlerte(
                            etudiant.getNom(), cours.getNom(), tauxAbsence);

                    mailService.envoyerEmail(
                            etudiant.getEmail(),
                            "Alerte absences — " + cours.getNom(),
                            contenuEmail);
                }
            }
        }

        log.info("Scheduler absences terminé.");
    }
}
