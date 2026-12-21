package com.fitcal.repository;

import com.fitcal.model.WorkoutLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkoutLogRepository extends JpaRepository<WorkoutLog, Long> {
    List<WorkoutLog> findByUserIdAndRoutineNameOrderByIdAsc(Long userId, String routineName);
    List<WorkoutLog> findByIsTemplateTrueAndRoutineNameOrderByIdAsc(String routineName);
    Optional<WorkoutLog> findByIdAndUserId(Long id, Long userId);
}
