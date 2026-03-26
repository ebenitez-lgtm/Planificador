package com.planificador.dto;

public class GameRequest {

    private String name;
    private String platform;
    private String currentProgress;
    private String emulatorPath;
    private String romPath;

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
}
