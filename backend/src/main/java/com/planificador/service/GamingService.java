package com.planificador.service;

import com.planificador.model.Achievement;
import com.planificador.model.Game;
import com.planificador.repository.AchievementRepository;
import com.planificador.repository.GameRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GamingService {

    private final GameRepository gameRepository;
    private final AchievementRepository achievementRepository;
    private final SteamService steamService;

    public GamingService(GameRepository gameRepository, AchievementRepository achievementRepository, SteamService steamService) {
        this.gameRepository = gameRepository;
        this.achievementRepository = achievementRepository;
        this.steamService = steamService;
    }

    public List<Game> findAllGames() {
        return gameRepository.findAllByOrderByCreatedAtDesc();
    }

    public Game findGameById(Long id) {
        return gameRepository.findById(id).orElse(null);
    }

    public Game createGame(String name, String platform, String currentProgress, String emulatorPath, String romPath) {
        Game g = new Game();
        g.setName(name != null ? name : "");
        g.setPlatform(platform != null ? platform : "");
        g.setCurrentProgress(currentProgress != null ? currentProgress : "");
        g.setEmulatorPath(emulatorPath);
        g.setRomPath(romPath);
        return gameRepository.save(g);
    }

    public Game updateGame(Long id, String name, String platform, String currentProgress, String emulatorPath, String romPath) {
        Game g = gameRepository.findById(id).orElse(null);
        if (g == null) return null;
        if (name != null) g.setName(name);
        if (platform != null) g.setPlatform(platform);
        if (currentProgress != null) g.setCurrentProgress(currentProgress);
        if (emulatorPath != null) g.setEmulatorPath(emulatorPath);
        if (romPath != null) g.setRomPath(romPath);
        return gameRepository.save(g);
    }

    public boolean deleteGame(Long id) {
        if (!gameRepository.existsById(id)) return false;
        gameRepository.deleteById(id);
        return true;
    }

    public List<Achievement> findAchievementsByGameId(Long gameId) {
        return achievementRepository.findByGameId(gameId);
    }

    public Achievement findAchievementById(Long id) {
        return achievementRepository.findById(id).orElse(null);
    }

    public Achievement createAchievement(Long gameId, String name, boolean completed) {
        Achievement a = new Achievement();
        a.setGameId(gameId);
        a.setName(name != null ? name : "");
        a.setCompleted(completed);
        return achievementRepository.save(a);
    }

    public Achievement updateAchievement(Long id, String name, Boolean completed) {
        Achievement a = achievementRepository.findById(id).orElse(null);
        if (a == null) return null;
        if (name != null) a.setName(name);
        if (completed != null) a.setCompleted(completed);
        return achievementRepository.save(a);
    }

    public Achievement setAchievementCompleted(Long id, boolean completed) {
        Achievement a = achievementRepository.findById(id).orElse(null);
        if (a == null) return null;
        a.setCompleted(completed);
        return achievementRepository.save(a);
    }

    public boolean deleteAchievement(Long id) {
        if (!achievementRepository.existsById(id)) return false;
        achievementRepository.deleteById(id);
        return true;
    }

    @Transactional
    public SteamImportResult importFromSteam(String steamId, boolean includeAchievements) {
        if (!steamService.isConfigured()) {
            throw new IllegalStateException("Steam API key no configurada");
        }

        List<SteamService.OwnedSteamGame> steamGames = steamService.getOwnedGames(steamId);
        int importedAchievements = 0;
        List<Game> importedGames = new java.util.ArrayList<>();

        for (SteamService.OwnedSteamGame sg : steamGames) {
            Game existing = gameRepository.findByPlatformIgnoreCaseAndSteamAppId("STEAM", sg.appId());
            Game game = existing != null ? existing : new Game();

            game.setName(sg.name());
            game.setPlatform("STEAM");
            game.setSteamAppId(sg.appId());
            game.setTotalPlaytimeMinutes(sg.playtimeMinutes());
            game.setCurrentProgress("Tiempo jugado: " + sg.playtimeMinutes() + " min");
            game = gameRepository.save(game);

            if (includeAchievements) {
                List<Achievement> steamAchievements = steamService.getPlayerAchievements(steamId, sg.appId());
                int completed = 0;
                achievementRepository.deleteByGameId(game.getId());
                for (Achievement achievement : steamAchievements) {
                    achievement.setGameId(game.getId());
                    if (achievement.isCompleted()) completed++;
                }
                if (!steamAchievements.isEmpty()) {
                    achievementRepository.saveAll(steamAchievements);
                }
                game.setAchievementsTotal(steamAchievements.size());
                game.setAchievementsCompleted(completed);
                game = gameRepository.save(game);
                importedAchievements += steamAchievements.size();
            }

            importedGames.add(game);
        }

        return new SteamImportResult(importedGames.size(), importedAchievements, importedGames);
    }

    public record SteamImportResult(int importedGames, int importedAchievements, List<Game> games) {}
}
