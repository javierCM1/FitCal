package com.fitcal.service;

import com.fitcal.dto.NutritionDtos.BmiResponse;
import com.fitcal.dto.NutritionDtos.MacroTargetsDto;
import com.fitcal.model.User;
import org.springframework.stereotype.Service;

@Service
public class NutritionService {

    public double calculateBmr(String gender, double weightKg, double heightCm, int age) {
        double normalizedHeightCm = heightCm <= 3.0 ? heightCm * 100.0 : heightCm;
        if ("masculino".equalsIgnoreCase(gender) || "hombre".equalsIgnoreCase(gender)) {
            return 88.36 + (13.4 * weightKg) + (4.8 * normalizedHeightCm) - (5.7 * age);
        }
        return 447.6 + (9.2 * weightKg) + (3.1 * normalizedHeightCm) - (4.3 * age);
    }

    public double activityMultiplier(String activityLevel) {
        if (activityLevel == null) return 1.55;
        return switch (activityLevel.toLowerCase()) {
            case "sedentario" -> 1.2;
            case "ligero" -> 1.375;
            case "moderado" -> 1.55;
            case "activo" -> 1.725;
            case "muy-activo" -> 1.9;
            case "extremadamente-activo" -> 2.0;
            default -> 1.55;
        };
    }

    public double applyHealthGoal(double tdee, String healthGoal) {
        if (healthGoal == null) return tdee;
        return switch (healthGoal.toLowerCase()) {
            case "perder" -> tdee * 0.85;
            case "agresivo" -> tdee * 0.70;
            case "ganar" -> tdee * 1.15;
            case "ganar-agresivo" -> tdee * 1.30;
            default -> tdee;
        };
    }

    public MacroTargetsDto calculateDailyTargets(User user) {
        double weight = user.getWeightKg() != null && user.getWeightKg() > 0 ? user.getWeightKg() : 70.0;
        double height = user.getHeightCm() != null && user.getHeightCm() > 0 ? user.getHeightCm() : 175.0;
        int age = user.getAge() != null && user.getAge() > 0 ? user.getAge() : 25;
        return calculateDailyTargets(user.getGender(), weight, height, age, user.getActivityLevel(), user.getHealthGoal());
    }

    public MacroTargetsDto calculateDailyTargets(
            String gender, double weightKg, double heightCm, int age, String activityLevel, String healthGoal
    ) {
        double bmr = calculateBmr(gender, weightKg, heightCm, age);
        double tdee = bmr * activityMultiplier(activityLevel);
        double calories = Math.max(1200, Math.min(5000, applyHealthGoal(tdee, healthGoal)));

        double carbs = (calories * 0.50) / 4.0;
        double protein = (calories * 0.30) / 4.0;
        double fat = (calories * 0.20) / 9.0;

        return new MacroTargetsDto(
                Math.round(calories),
                Math.round(protein),
                Math.round(carbs),
                Math.round(fat)
        );
    }

    public double calculateBmiValue(Double weightKg, Double heightCm) {
        if (weightKg == null || heightCm == null || weightKg <= 0 || heightCm <= 0) {
            return 0.0;
        }
        double heightM = heightCm > 3.0 ? heightCm / 100.0 : heightCm;
        return Math.round((weightKg / (heightM * heightM)) * 100.0) / 100.0;
    }

    public String classifyBmi(String gender, double bmi) {
        if (bmi <= 0) return "Sin datos";
        boolean male = "masculino".equalsIgnoreCase(gender) || "hombre".equalsIgnoreCase(gender);
        if (male) {
            if (bmi < 20) return "Bajo peso";
            if (bmi < 25) return "Normal";
            if (bmi < 30) return "Sobrepeso";
            return "Obesidad";
        } else {
            if (bmi < 19) return "Bajo peso";
            if (bmi < 24) return "Normal";
            if (bmi < 29) return "Sobrepeso";
            return "Obesidad";
        }
    }

    public BmiResponse calculateFullMetrics(
            String gender, double heightCm, double weightKg, int age, String activityLevel, String healthGoal
    ) {
        double bmi = calculateBmiValue(weightKg, heightCm);
        String classification = classifyBmi(gender, bmi);
        double bmr = Math.round(calculateBmr(gender, weightKg, heightCm, age));
        MacroTargetsDto targets = calculateDailyTargets(gender, weightKg, heightCm, age, activityLevel, healthGoal);
        return new BmiResponse(bmi, classification, bmr, targets);
    }
}
