package com.fitcal.repository;

import com.fitcal.model.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MealLogRepository extends JpaRepository<MealLog, Long> {
    List<MealLog> findByUserIdAndLogDateOrderByCreatedAtAsc(Long userId, LocalDate logDate);
    Optional<MealLog> findByIdAndUserId(Long id, Long userId);
}
