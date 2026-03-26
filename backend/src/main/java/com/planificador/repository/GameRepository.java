package com.planificador.repository;

import com.planificador.model.Game;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GameRepository extends JpaRepository<Game, Long> {

    List<Game> findAllByOrderByCreatedAtDesc();
    Game findByPlatformIgnoreCaseAndSteamAppId(String platform, Long steamAppId);
}
