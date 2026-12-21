package com.fitcal.repository;

import com.fitcal.model.WorkoutSetLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkoutSetLogRepository extends JpaRepository<WorkoutSetLog, Long> {
    List<WorkoutSetLog> findBySessionIdOrderByLoggedAtAsc(Long sessionId);
    Optional<WorkoutSetLog> findFirstBySessionIdOrderByLoggedAtDesc(Long sessionId);
    List<WorkoutSetLog> findByUserIdOrderByLoggedAtDesc(Long userId);
    List<WorkoutSetLog> findByUserIdAndExerciseIdOrderByLoggedAtDesc(Long userId, Long exerciseId);
    Optional<WorkoutSetLog> findByIdAndUserId(Long id, Long userId);
}
