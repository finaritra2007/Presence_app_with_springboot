package com.presence.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.presence.config.JwtUtil;
import com.presence.dto.LoginRequest;
import com.presence.dto.LoginResponse;
import com.presence.dto.RegisterRequest;
import com.presence.entity.User;
import com.presence.enums.Role;
import com.presence.enums.StatutCompte;
import com.presence.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final MailService mailService;

    @Value("${app.admin.email}")
    private String adminEmail;

    // ── Register ──────────────────────────────────────────────────────────────

    public LoginResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }

        StatutCompte statut = request.getRole() == Role.PROF
                ? StatutCompte.EN_ATTENTE
                : StatutCompte.ACTIF;

        User user = User.builder()
                .nom(request.getNom())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .statut(statut)
                .build();

        userRepository.save(user);

        if (request.getRole() == Role.PROF) {
            mailService.envoyerEmail(
                adminEmail,
                "Nouvelle demande de compte professeur — PresenceApp",
                "Bonjour,\n\n"
                + "Un nouveau professeur souhaite rejoindre PresenceApp :\n\n"
                + "Nom   : " + user.getNom() + "\n"
                + "Email : " + user.getEmail() + "\n\n"
                + "Connectez-vous à l'interface admin pour valider ou rejeter ce compte.\n\n"
                + "Cordialement,\nPresenceApp"
            );
            return LoginResponse.builder()
                    .nom(user.getNom())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .id(user.getId())
                    .statut(statut)
                    .build();
        }

        String token = jwtUtil.generateToken(
                user.getEmail(), user.getRole().name(), user.getId());

        return LoginResponse.builder()
                .token(token)
                .nom(user.getNom())
                .email(user.getEmail())
                .role(user.getRole())
                .id(user.getId())
                .statut(statut)
                .build();
    }

    // ── Login ─────────────────────────────────────────────────────────────────

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email introuvable"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Mot de passe incorrect");
        }

        if (user.getStatut() == StatutCompte.EN_ATTENTE) {
            throw new RuntimeException(
                "Votre compte est en attente de validation par l'administrateur.");
        }
        if (user.getStatut() == StatutCompte.REJETE) {
            throw new RuntimeException(
                "Votre demande de compte a été refusée. Contactez l'administration.");
        }

        String token = jwtUtil.generateToken(
                user.getEmail(), user.getRole().name(), user.getId());

        return LoginResponse.builder()
                .token(token)
                .nom(user.getNom())
                .email(user.getEmail())
                .role(user.getRole())
                .id(user.getId())
                .statut(user.getStatut())
                .build();
    }

    // ── Paramètres — modifier profil ──────────────────────────────────────────

    public LoginResponse updateProfil(Long userId, String nom, String email) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // Vérifier que le nouvel email n'est pas déjà pris par quelqu'un d'autre
        if (!user.getEmail().equals(email) && userRepository.existsByEmail(email)) {
            throw new RuntimeException("Cet email est déjà utilisé par un autre compte.");
        }

        user.setNom(nom);
        user.setEmail(email);
        userRepository.save(user);

        // Regénérer le token avec le nouvel email
        String token = jwtUtil.generateToken(
                user.getEmail(), user.getRole().name(), user.getId());

        return LoginResponse.builder()
                .token(token)
                .nom(user.getNom())
                .email(user.getEmail())
                .role(user.getRole())
                .id(user.getId())
                .statut(user.getStatut())
                .build();
    }

    // ── Paramètres — changer mot de passe ────────────────────────────────────

    public void updatePassword(Long userId, String ancienMdp, String nouveauMdp) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (!passwordEncoder.matches(ancienMdp, user.getPassword())) {
            throw new RuntimeException("Mot de passe actuel incorrect.");
        }

        if (nouveauMdp.length() < 6) {
            throw new RuntimeException("Le nouveau mot de passe doit contenir au moins 6 caractères.");
        }

        user.setPassword(passwordEncoder.encode(nouveauMdp));
        userRepository.save(user);
    }

    // ── Admin — lecture ───────────────────────────────────────────────────────

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getProfsEnAttente() {
        return userRepository.findByRoleAndStatut(Role.PROF, StatutCompte.EN_ATTENTE);
    }

    // ── Admin — validation profs ──────────────────────────────────────────────

    public void validerProf(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        user.setStatut(StatutCompte.ACTIF);
        userRepository.save(user);

        mailService.envoyerEmail(
            user.getEmail(),
            "Compte validé — PresenceApp",
            "Bonjour " + user.getNom() + ",\n\n"
            + "Votre compte professeur a été validé. "
            + "Vous pouvez maintenant vous connecter à PresenceApp.\n\n"
            + "Cordialement,\nL'administration PresenceApp"
        );
    }

    public void rejeterProf(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        user.setStatut(StatutCompte.REJETE);
        userRepository.save(user);

        mailService.envoyerEmail(
            user.getEmail(),
            "Demande de compte refusée — PresenceApp",
            "Bonjour " + user.getNom() + ",\n\n"
            + "Votre demande de compte professeur n'a pas été approuvée.\n"
            + "Pour plus d'informations, contactez l'administration.\n\n"
            + "Cordialement,\nL'administration PresenceApp"
        );
    }

    // ── Admin — activer / désactiver ──────────────────────────────────────────

    public void changerStatut(Long id, StatutCompte statut) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (user.getRole() == Role.ADMIN) {
            throw new RuntimeException(
                "Impossible de modifier le statut d'un administrateur.");
        }

        user.setStatut(statut);
        userRepository.save(user);
    }
}