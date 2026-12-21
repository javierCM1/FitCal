package com.fitcal.dto;

import com.fitcal.model.Exercise;
import com.fitcal.model.WorkoutLog;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;

public final class CatalogDtos {
    private CatalogDtos() {}

    public record FoodRequest(
            @NotBlank String name,
            @NotNull @PositiveOrZero Double calories,
            @NotNull @PositiveOrZero Double protein,
            @NotNull @PositiveOrZero Double fat,
            @NotNull @PositiveOrZero Double carbs,
            @NotBlank String category,
            String servingSize,
            String diet
    ) {}

    public record RecipeRequest(
            @NotBlank String name,
            @NotBlank String ingredients,
            @NotBlank String preparation,
            @NotNull @Positive Integer prepTimeMinutes,
            @NotNull @PositiveOrZero Integer calories,
            String imageUrl
    ) {}

    public record ExerciseRequest(
            @NotBlank String name,
            @NotBlank String category,
            String imageUrl
    ) {}

    public record WorkoutLogRequest(
            @NotNull Long exerciseId,
            @NotBlank String dayOfWeek,
            String routineName,
            @NotNull @Positive Integer sets,
            @NotNull @Positive Integer reps,
            @NotNull @PositiveOrZero Double restMinutes
    ) {}

    public record WorkoutLogItemDto(
            Long id,
            String routineName,
            String dayOfWeek,
            Integer sets,
            Integer reps,
            Double restMinutes,
            boolean isTemplate,
            Exercise exercise
    ) {
        public static WorkoutLogItemDto from(WorkoutLog log) {
            return new WorkoutLogItemDto(
                    log.getId(),
                    log.getRoutineName(),
                    log.getDayOfWeek(),
                    log.getSets(),
                    log.getReps(),
                    log.getRestMinutes(),
                    Boolean.TRUE.equals(log.getIsTemplate()),
                    log.getExercise()
            );
        }
    }

    public record WorkoutRoutineResponse(
            String routineName,
            String selectedDay,
            boolean isPremiumRoutine,
            boolean locked,
            List<String> activeDays,
            List<WorkoutLogItemDto> exercises
    ) {}
}
