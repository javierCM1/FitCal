package com.fitcal.service;

import com.fitcal.dto.CatalogDtos.WorkoutLogItemDto;
import com.fitcal.dto.CatalogDtos.WorkoutLogRequest;
import com.fitcal.dto.CatalogDtos.WorkoutRoutineResponse;
import com.fitcal.model.Exercise;
import com.fitcal.model.User;
import com.fitcal.model.WorkoutLog;
import com.fitcal.repository.ExerciseRepository;
import com.fitcal.repository.WorkoutLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class WorkoutService {

    public static final String CUSTOM_ROUTINE = "Rutina Personalizada";
    private static final Set<String> PREMIUM_ROUTINES = Set.of("Torso Pierna", "Pecho y Biceps");

    private final WorkoutLogRepository workoutLogRepository;
    private final ExerciseRepository exerciseRepository;
    private final AuthService authService;

    public WorkoutService(
            WorkoutLogRepository workoutLogRepository,
            ExerciseRepository exerciseRepository,
            AuthService authService
    ) {
        this.workoutLogRepository = workoutLogRepository;
        this.exerciseRepository = exerciseRepository;
        this.authService = authService;
    }

    public WorkoutRoutineResponse getRoutine(String email, String routineName, String dayOfWeek) {
        User user = authService.getByEmail(email);
        String routine = (routineName == null || routineName.isBlank()) ? CUSTOM_ROUTINE : routineName;
        String day = (dayOfWeek == null || dayOfWeek.isBlank()) ? "Lunes" : dayOfWeek;

        boolean isPremiumRoutine = PREMIUM_ROUTINES.contains(routine);
        boolean locked = isPremiumRoutine && !Boolean.TRUE.equals(user.getIsPremium());

        List<WorkoutLog> allLogs = CUSTOM_ROUTINE.equalsIgnoreCase(routine)
                ? workoutLogRepository.findByUserIdAndRoutineNameOrderByIdAsc(user.getId(), CUSTOM_ROUTINE)
                : workoutLogRepository.findByIsTemplateTrueAndRoutineNameOrderByIdAsc(routine);

        List<String> activeDays = allLogs.stream()
                .map(WorkoutLog::getDayOfWeek)
                .distinct()
                .toList();

        List<WorkoutLogItemDto> dayExercises = locked
                ? List.of()
                : allLogs.stream()
                        .filter(w -> day.equalsIgnoreCase(w.getDayOfWeek()))
                        .map(WorkoutLogItemDto::from)
                        .toList();

        return new WorkoutRoutineResponse(routine, day, isPremiumRoutine, locked, activeDays, dayExercises);
    }

    @Transactional
    public WorkoutLogItemDto addExerciseToCustomRoutine(String email, WorkoutLogRequest req) {
        User user = authService.getByEmail(email);
        Exercise exercise = exerciseRepository.findById(req.exerciseId())
                .orElseThrow(() -> new IllegalArgumentException("Ejercicio no encontrado"));

        WorkoutLog log = new WorkoutLog();
        log.setUser(user);
        log.setExercise(exercise);
        log.setRoutineName(CUSTOM_ROUTINE);
        log.setDayOfWeek(req.dayOfWeek());
        log.setSets(req.sets());
        log.setReps(req.reps());
        log.setRestMinutes(req.restMinutes());
        log.setIsTemplate(false);

        return WorkoutLogItemDto.from(workoutLogRepository.save(log));
    }

    @Transactional
    public void deleteCustomWorkoutLog(String email, Long id) {
        User user = authService.getByEmail(email);
        WorkoutLog log = workoutLogRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Ejercicio de rutina no encontrado"));
        workoutLogRepository.delete(log);
    }
}
