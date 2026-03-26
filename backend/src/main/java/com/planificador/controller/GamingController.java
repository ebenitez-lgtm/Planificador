package com.planificador.controller;

import com.planificador.dto.AchievementRequest;
import com.planificador.dto.GameRequest;
import com.planificador.dto.SteamImportResponse;
import com.planificador.model.Achievement;
import com.planificador.model.Game;
import com.planificador.service.GamingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/videojuegos")
public class GamingController {

    private final GamingService gamingService;

    public GamingController(GamingService gamingService) {
        this.gamingService = gamingService;
    }

    @GetMapping("/juegos")
    public List<Game> listGames() {
        return gamingService.findAllGames();
    }

    @GetMapping("/juegos/{id}")
    public ResponseEntity<Game> getGame(@PathVariable Long id) {
        Game g = gamingService.findGameById(id);
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @PostMapping("/juegos")
    public ResponseEntity<Game> createGame(@RequestBody GameRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Game g = gamingService.createGame(request.getName(), request.getPlatform(), request.getCurrentProgress(),
            request.getEmulatorPath(), request.getRomPath());
        return ResponseEntity.status(201).body(g);
    }

    @PutMapping("/juegos/{id}")
    public ResponseEntity<Game> updateGame(@PathVariable Long id, @RequestBody GameRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Game g = gamingService.updateGame(id, request.getName(), request.getPlatform(), request.getCurrentProgress(),
            request.getEmulatorPath(), request.getRomPath());
        return g != null ? ResponseEntity.ok(g) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/juegos/{id}")
    public ResponseEntity<Void> deleteGame(@PathVariable Long id) {
        return gamingService.deleteGame(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/juegos/{gameId}/logros")
    public List<Achievement> listAchievements(@PathVariable Long gameId) {
        return gamingService.findAchievementsByGameId(gameId);
    }

    @PostMapping("/juegos/{gameId}/logros")
    public ResponseEntity<Achievement> createAchievement(@PathVariable Long gameId, @RequestBody AchievementRequest request) {
        if (request == null || gamingService.findGameById(gameId) == null) {
            return ResponseEntity.badRequest().build();
        }
        Achievement a = gamingService.createAchievement(gameId, request.getName(), request.getCompleted() != null && request.getCompleted());
        return ResponseEntity.status(201).body(a);
    }

    @PutMapping("/logros/{id}")
    public ResponseEntity<Achievement> updateAchievement(@PathVariable Long id, @RequestBody AchievementRequest request) {
        if (request == null) return ResponseEntity.badRequest().build();
        Achievement a = gamingService.updateAchievement(id, request.getName(), request.getCompleted());
        return a != null ? ResponseEntity.ok(a) : ResponseEntity.notFound().build();
    }

    @PatchMapping("/logros/{id}/completar")
    public ResponseEntity<Achievement> setAchievementCompleted(@PathVariable Long id, @RequestParam boolean completado) {
        Achievement a = gamingService.setAchievementCompleted(id, completado);
        return a != null ? ResponseEntity.ok(a) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/logros/{id}")
    public ResponseEntity<Void> deleteAchievement(@PathVariable Long id) {
        return gamingService.deleteAchievement(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @PostMapping("/steam/importar")
    public ResponseEntity<SteamImportResponse> importFromSteam(
        @RequestParam String steamId,
        @RequestParam(defaultValue = "true") boolean incluirLogros
    ) {
        if (steamId == null || steamId.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        try {
            GamingService.SteamImportResult result = gamingService.importFromSteam(steamId.trim(), incluirLogros);
            SteamImportResponse response = new SteamImportResponse(
                result.importedGames(),
                result.importedAchievements(),
                result.games()
            );
            return ResponseEntity.ok(response);
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
