package com.presence.service;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class IaService {

    @Value("${groq.api.key}")
    private String apiKey;

    @Value("${groq.model}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final String GROQ_URL =
            "https://api.groq.com/openai/v1/chat/completions";

    // ============================================================
    // MÉTHODE PRINCIPALE — Appel API Groq
    // ============================================================
    public String genererTexte(String prompt) {
        try {
            log.info("=== GROQ API CALL ===");
            log.info("Modèle utilisé : {}", model);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            Map<String, Object> body = Map.of(
                "model", model,
                "messages", List.of(
                    Map.of("role", "user", "content", prompt)
                ),
                "max_tokens", 500
            );

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    GROQ_URL, entity, Map.class);

            log.info("Status HTTP: {}", response.getStatusCode());

            if (response.getStatusCode() == HttpStatus.OK
                    && response.getBody() != null) {

                List<Map<String, Object>> choices =
                        (List<Map<String, Object>>)
                        response.getBody().get("choices");

                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message =
                            (Map<String, Object>) choices.get(0).get("message");
                    String texte = (String) message.get("content");
                    log.info("✅ Réponse reçue : {}", texte);
                    return texte;
                }
            }

        } catch (HttpClientErrorException e) {
            log.error("❌ Erreur HTTP : {} - {}",
                    e.getStatusCode(), e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("❌ Erreur générale : {}", e.getMessage(), e);
        }

        return "Rapport non disponible.";
    }

    // ============================================================
    // RAPPORT SÉANCE — Avec vrais noms (méthode principale)
    // ============================================================
    public String genererRapportSeance(int nbPresents, int nbAbsents,
                                        String nomCours,
                                        List<String> nomsPresents,
                                        List<String> nomsAbsents) {

        String listePresents = nomsPresents.isEmpty()
                ? "aucun"
                : String.join(", ", nomsPresents);

        String listeAbsents = nomsAbsents.isEmpty()
                ? "aucun"
                : String.join(", ", nomsAbsents);

        String prompt = "Tu es un assistant pédagogique. "
                + "Génère un rapport de présence en français "
                + "pour la séance du cours \"" + nomCours + "\". "
                + "Étudiants présents (" + nbPresents + ") : "
                + listePresents + ". "
                + "Étudiants absents (" + nbAbsents + ") : "
                + listeAbsents + ". "
                + "RÈGLES TRÈS STRICTES À RESPECTER : "
                + "1. N'utilise JAMAIS Mme, M., Monsieur, Madame "
                + "car tu ne connais pas le genre des étudiants. "
                + "2. Utilise uniquement le nom complet sans aucune civilité. "
                + "3. N'invente AUCUN contenu de cours, AUCUNE activité fictive. "
                + "4. N'invente AUCUNE date, AUCUNE durée. "
                + "5. Ne mets PAS de champs vides comme [A compléter] "
                + "ou [Indiquer la durée]. "
                + "6. Pour les présents : "
                + "dis juste qu'ils ont assisté à la séance. "
                + "7. Pour les absents : "
                + "dis juste qu'ils étaient absents et recommande "
                + "de rattraper le cours. "
                + "8. Sois très court et factuel, maximum 6 lignes. "
                + "9. Ne suppose RIEN sur le contenu du cours.";

        return genererTexte(prompt);
    }

    // ============================================================
    // RAPPORT SÉANCE — Sans noms (compatibilité)
    // ============================================================
    public String genererRapportSeance(int nbPresents, int nbAbsents,
                                        String nomCours) {
        String prompt = "Tu es un assistant pédagogique. "
                + "Génère un rapport de présence en français "
                + "pour la séance du cours \"" + nomCours + "\". "
                + "Présents : " + nbPresents + ". "
                + "Absents : " + nbAbsents + ". "
                + "RÈGLES TRÈS STRICTES À RESPECTER : "
                + "1. N'invente AUCUN nom d'étudiant. "
                + "2. N'utilise JAMAIS Mme, M., Monsieur, Madame. "
                + "3. N'invente AUCUNE date, AUCUNE durée fictive. "
                + "4. N'invente AUCUN contenu de cours fictif. "
                + "5. Ne mets PAS de champs vides comme [A compléter]. "
                + "6. Sois concis et factuel, maximum 5 lignes.";
        return genererTexte(prompt);
    }

    // ============================================================
    // EMAIL ALERTE ABSENCE
    // ============================================================
    public String genererEmailAlerte(String nomEtudiant, String nomCours,
                                  int tauxAbsence) {
    String prompt = "Rédige un email d'alerte bienveillant en français "
            + "pour l'étudiant " + nomEtudiant
            + " dont le taux d'absence dans le cours \""
            + nomCours + "\" est de " + tauxAbsence + "%. "
            + "RÈGLES TRÈS STRICTES : "
            + "1. L'email doit être encourageant et bienveillant. "
            + "2. Court : 4-5 phrases maximum. "
            + "3. N'utilise JAMAIS Mme, M., Monsieur, Madame. "
            + "4. Appelle l'étudiant par son nom : " + nomEtudiant + ". "
            + "5. N'invente AUCUNE date, AUCUN chiffre fictif. "
            + "6. Utilise le taux d'absence fourni : " + tauxAbsence + "%. "
            + "7. Ne mets PAS de sujet, juste le corps du message. "
            + "8. Incite l'étudiant à améliorer sa présence. "
            + "9. Signe avec 'L'équipe pédagogique' à la fin. "
            + "10. Ne mets JAMAIS [Votre nom] ou des crochets vides.";
    return genererTexte(prompt);
}
}