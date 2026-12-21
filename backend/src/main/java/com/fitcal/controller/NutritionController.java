package com.fitcal.controller;

import com.fitcal.dto.NutritionDtos.*;
import com.fitcal.model.User;
import com.fitcal.repository.UserRepository;
import com.fitcal.service.AuthService;
import com.fitcal.service.MealLogService;
import com.fitcal.service.NutritionService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class NutritionController {

    private final NutritionService nutritionService;
    private final MealLogService mealLogService;
    private final AuthService authService;
    private final UserRepository userRepository;

    public NutritionController(
            NutritionService nutritionService,
            MealLogService mealLogService,
            AuthService authService,
            UserRepository userRepository
    ) {
        this.nutritionService = nutritionService;
        this.mealLogService = mealLogService;
        this.authService = authService;
        this.userRepository = userRepository;
    }

    @PostMapping("/nutrition/calculate")
    public BmiResponse calculateMetrics(Authentication auth, @Valid @RequestBody BmiRequest req) {
        String activity = req.activityLevel();
        String goal = req.healthGoal();

        if (auth != null) {
            User user = authService.getByEmail(auth.getName());
            if (activity == null || activity.isBlank()) activity = user.getActivityLevel();
            if (goal == null || goal.isBlank()) goal = user.getHealthGoal();

            if (req.saveToProfile()) {
                user.setGender(req.gender());
                user.setHeightCm(req.heightCm());
                user.setWeightKg(req.weightKg());
                user.setAge(req.age());
                if (activity != null) user.setActivityLevel(activity);
                if (goal != null) user.setHealthGoal(goal);
                userRepository.save(user);
            }
        }

        return nutritionService.calculateFullMetrics(
                req.gender(), req.heightCm(), req.weightKg(), req.age(), activity, goal
        );
    }

    @GetMapping("/meal-logs")
    public DailyNutritionSummaryDto getDailySummary(
            Authentication auth,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return mealLogService.getDailySummary(auth.getName(), date);
    }

    @PostMapping("/meal-logs")
    @ResponseStatus(HttpStatus.CREATED)
    public MealLogItemDto addMealLog(Authentication auth, @Valid @RequestBody MealLogRequest req) {
        return mealLogService.addMealLog(auth.getName(), req);
    }

    @DeleteMapping("/meal-logs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMealLog(Authentication auth, @PathVariable Long id) {
        mealLogService.deleteMealLog(auth.getName(), id);
    }

    @GetMapping("/meal-plan")
    public List<DailyMealPlanDto> getWeeklyMealPlan(Authentication auth) {
        return mealLogService.generateWeeklyMealPlan(auth.getName());
    }
}
