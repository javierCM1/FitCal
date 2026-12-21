package com.fitcal.repository;

import com.fitcal.model.WorkoutSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkoutSessionRepository extends JpaRepository<WorkoutSession, Long> {
    Optional<WorkoutSession> findFirstByUserIdAndFinishedAtIsNullOrderByStartedAtDesc(Long userId);
    Optional<WorkoutSession> findByIdAndUserId(Long id, Long userId);
    List<WorkoutSession> findByUserIdOrderByStartedAtDesc(Long userId);
}
