package com.planificador.repository;

import com.planificador.model.Achievement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface AchievementRepository extends JpaRepository<Achievement, Long> {

    List<Achievement> findByGameId(Long gameId);

    @Modifying
    @Transactional
    void deleteByGameId(Long gameId);
}
