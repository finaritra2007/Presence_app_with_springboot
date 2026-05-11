package com.presence.controller;

import com.presence.dto.PresenceResponse;
import com.presence.service.PresenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/presence")
@RequiredArgsConstructor
public class PresenceController {

    private final PresenceService presenceService;

    @GetMapping("/scan")
    public ResponseEntity<?> scanQr(
            @RequestParam String token,
            Authentication auth) {
        try {
            presenceService.enregistrerPresenceScan(token, auth.getName());
            return ResponseEntity.ok(Map.of("message", "Présence enregistrée avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/manuel")
    public ResponseEntity<?> presenceManuelle(
            @RequestParam Long seanceId,
            @RequestParam Long etudiantId,
            Authentication auth) {
        try {
            presenceService.enregistrerPresenceManuelle(seanceId, etudiantId);
            return ResponseEntity.ok(Map.of("message", "Présence manuelle enregistrée"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/seance/{seanceId}")
    public ResponseEntity<?> getPresencesParSeance(
            @PathVariable Long seanceId,
            Authentication auth) {
        try {
            List<PresenceResponse> presences = presenceService.getPresencesParSeance(seanceId);
            return ResponseEntity.ok(presences);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}