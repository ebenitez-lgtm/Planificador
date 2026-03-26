package com.planificador.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.planificador.model.Achievement;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.List;

@Service
public class SteamService {

    private static final String BASE_URL = "https://api.steampowered.com";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper;

    @Value("${steam.api.key:}")
    private String steamApiKey;

    public SteamService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public boolean isConfigured() {
        return steamApiKey != null && !steamApiKey.isBlank();
    }

    public List<OwnedSteamGame> getOwnedGames(String steamId) {
        String url = UriComponentsBuilder.fromHttpUrl(BASE_URL + "/IPlayerService/GetOwnedGames/v0001/")
            .queryParam("key", steamApiKey)
            .queryParam("steamid", steamId)
            .queryParam("include_appinfo", true)
            .queryParam("include_played_free_games", true)
            .toUriString();

        String json = restTemplate.getForObject(url, String.class);
        List<OwnedSteamGame> result = new ArrayList<>();
        try {
            JsonNode games = objectMapper.readTree(json).path("response").path("games");
            if (games.isArray()) {
                for (JsonNode game : games) {
                    long appId = game.path("appid").asLong();
                    String name = game.path("name").asText("");
                    int playtime = game.path("playtime_forever").asInt(0);
                    result.add(new OwnedSteamGame(appId, name, playtime));
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("No se pudo parsear la respuesta de Steam", e);
        }
        return result;
    }

    public List<Achievement> getPlayerAchievements(String steamId, Long appId) {
        String url = UriComponentsBuilder.fromHttpUrl(BASE_URL + "/ISteamUserStats/GetPlayerAchievements/v0001/")
            .queryParam("key", steamApiKey)
            .queryParam("steamid", steamId)
            .queryParam("appid", appId)
            .queryParam("l", "spanish")
            .toUriString();

        List<Achievement> achievements = new ArrayList<>();
        String json;
        try {
            json = restTemplate.getForObject(url, String.class);
        } catch (HttpClientErrorException.Forbidden | HttpClientErrorException.BadRequest e) {
            // Steam puede responder 403 por privacidad o 400 cuando el juego no expone stats/logros.
            return achievements;
        }

        try {
            JsonNode root = objectMapper.readTree(json).path("playerstats");
            if (!root.path("success").asBoolean(false)) return achievements;

            JsonNode list = root.path("achievements");
            if (list.isArray()) {
                for (JsonNode item : list) {
                    Achievement achievement = new Achievement();
                    String apiName = item.path("apiname").asText("");
                    achievement.setName(apiName);
                    achievement.setCompleted(item.path("achieved").asInt(0) == 1);
                    achievements.add(achievement);
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("No se pudo parsear logros de Steam", e);
        }
        return achievements;
    }

    public record OwnedSteamGame(Long appId, String name, Integer playtimeMinutes) {}
}
