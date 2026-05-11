package com.presence.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class MailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void envoyerEmail(String destinataire, String sujet, String contenu) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(destinataire);
            message.setSubject(sujet);
            message.setText(contenu);
            mailSender.send(message);
            log.info("Email envoyé à {}", destinataire);
        } catch (Exception e) {
            log.error("Erreur envoi email à {} : {}", destinataire, e.getMessage());
        }
    }

    public void envoyerAlerteAbsence(String email, String nom,
                                      String nomCours, int taux) {
        String sujet = "Alerte absences — " + nomCours;
        String contenu = "Bonjour " + nom + ",\n\n"
                + "Votre taux d'absence dans le cours \""
                + nomCours + "\" est de " + taux + "%.\n"
                + "Ce taux dépasse le seuil autorisé.\n\n"
                + "Merci de régulariser votre situation.\n\n"
                + "Cordialement,\nL'administration.";
        envoyerEmail(email, sujet, contenu);
    }
}