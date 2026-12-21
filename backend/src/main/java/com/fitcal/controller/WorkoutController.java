package com.fitcal.controller;

import com.fitcal.dto.CatalogDtos.WorkoutLogItemDto;
import com.fitcal.dto.CatalogDtos.WorkoutLogRequest;
import com.fitcal.dto.CatalogDtos.WorkoutRoutineResponse;
import com.fitcal.service.WorkoutService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/workouts")
public class WorkoutController {

    private final WorkoutService workoutService;

    public WorkoutController(WorkoutService workoutService) {
        this.workoutService = workoutService;
    }

    @GetMapping
    public WorkoutRoutineResponse getRoutine(
            Authentication auth,
            @RequestParam(required = false, defaultValue = "Rutina Personalizada") String routine,
            @RequestParam(required = false, defaultValue = "Lunes") String day
    ) {
        return workoutService.getRoutine(auth.getName(), routine, day);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkoutLogItemDto addExercise(Authentication auth, @Valid @RequestBody WorkoutLogRequest req) {
        return workoutService.addExerciseToCustomRoutine(auth.getName(), req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExercise(Authentication auth, @PathVariable Long id) {
        workoutService.deleteCustomWorkoutLog(auth.getName(), id);
    }
}
