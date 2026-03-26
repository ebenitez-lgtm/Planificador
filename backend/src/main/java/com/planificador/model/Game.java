package com.planificador.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "games")
public class Game {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 255)
    private String name;

    @Column(length = 100)
    private String platform;

    @Column(name = "current_progress", length = 255)
    private String currentProgress;

    @Column(name = "emulator_path", length = 500)
    private String emulatorPath;

    @Column(name = "rom_path", length = 500)
    private String romPath;

    @Column(name = "steam_app_id")
    private Long steamAppId;

    @Column(name = "total_playtime_minutes")
    private Integer totalPlaytimeMinutes;

    @Column(name = "achievements_completed")
    private Integer achievementsCompleted;

    @Column(name = "achievements_total")
    private Integer achievementsTotal;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Game() {}

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public String getCurrentProgress() { return currentProgress; }
    public void setCurrentProgress(String currentProgress) { this.currentProgress = currentProgress; }
    public String getEmulatorPath() { return emulatorPath; }
    public void setEmulatorPath(String emulatorPath) { this.emulatorPath = emulatorPath; }
    public String getRomPath() { return romPath; }
    public void setRomPath(String romPath) { this.romPath = romPath; }
    public Long getSteamAppId() { return steamAppId; }
    public void setSteamAppId(Long steamAppId) { this.steamAppId = steamAppId; }
    public Integer getTotalPlaytimeMinutes() { return totalPlaytimeMinutes; }
    public void setTotalPlaytimeMinutes(Integer totalPlaytimeMinutes) { this.totalPlaytimeMinutes = totalPlaytimeMinutes; }
    public Integer getAchievementsCompleted() { return achievementsCompleted; }
    public void setAchievementsCompleted(Integer achievementsCompleted) { this.achievementsCompleted = achievementsCompleted; }
    public Integer getAchievementsTotal() { return achievementsTotal; }
    public void setAchievementsTotal(Integer achievementsTotal) { this.achievementsTotal = achievementsTotal; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
