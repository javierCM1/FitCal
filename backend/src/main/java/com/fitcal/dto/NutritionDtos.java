package com.fitcal.dto;

import com.fitcal.model.Food;
import com.fitcal.model.MealLog;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;
import java.util.List;

public final class NutritionDtos {
    private NutritionDtos() {}

    public record BmiRequest(
            @NotBlank String gender,
            @NotNull @Positive Double heightCm,
            @NotNull @Positive Double weightKg,
            @NotNull @Positive Integer age,
            String activityLevel,
            String healthGoal,
            boolean saveToProfile
    ) {}

    public record MacroTargetsDto(
            double calories,
            double protein,
            double carbs,
            double fat
    ) {}

    public record BmiResponse(
            double bmi,
            String classification,
            double bmr,
            MacroTargetsDto dailyTargets
    ) {}

    public record MealLogRequest(
            @NotNull Long foodId,
            @NotBlank String mealType,
            @NotNull LocalDate logDate,
            @Positive Double servings
    ) {}

    public record MealLogItemDto(
            Long id,
            LocalDate logDate,
            String mealType,
            double servings,
            Long foodId,
            String foodName,
            String category,
            String servingSize,
            String diet,
            double calories,
            double protein,
            double carbs,
            double fat
    ) {
        public static MealLogItemDto from(MealLog log) {
            Food f = log.getFood();
            double s = log.getServings() != null ? log.getServings() : 1.0;
            return new MealLogItemDto(
                    log.getId(),
                    log.getLogDate(),
                    log.getMealType(),
                    s,
                    f.getId(),
                    f.getName(),
                    f.getCategory(),
                    f.getServingSize(),
                    f.getDiet(),
                    Math.round(f.getCalories() * s * 10.0) / 10.0,
                    Math.round(f.getProtein() * s * 10.0) / 10.0,
                    Math.round(f.getCarbs() * s * 10.0) / 10.0,
                    Math.round(f.getFat() * s * 10.0) / 10.0
            );
        }
    }

    public record DailyNutritionSummaryDto(
            LocalDate date,
            MacroTargetsDto targets,
            MacroTargetsDto consumed,
            MacroTargetsDto remaining,
            List<MealLogItemDto> items
    ) {}

    public record DailyMealPlanDto(
            String day,
            List<Food> meals,
            double totalCalories
    ) {}
}
