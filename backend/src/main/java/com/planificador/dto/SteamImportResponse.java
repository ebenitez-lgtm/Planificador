package com.planificador.dto;

import com.planificador.model.Game;

import java.util.List;

public class SteamImportResponse {

    private int importedGames;
    private int importedAchievements;
    private List<Game> games;

    public SteamImportResponse() {}

    public SteamImportResponse(int importedGames, int importedAchievements, List<Game> games) {
        this.importedGames = importedGames;
        this.importedAchievements = importedAchievements;
        this.games = games;
    }

    public int getImportedGames() { return importedGames; }
    public void setImportedGames(int importedGames) { this.importedGames = importedGames; }
    public int getImportedAchievements() { return importedAchievements; }
    public void setImportedAchievements(int importedAchievements) { this.importedAchievements = importedAchievements; }
    public List<Game> getGames() { return games; }
    public void setGames(List<Game> games) { this.games = games; }
}
