package com.fitcal.service;

import com.fitcal.dto.NutritionDtos.*;
import com.fitcal.model.Food;
import com.fitcal.model.MealLog;
import com.fitcal.model.User;
import com.fitcal.repository.FoodRepository;
import com.fitcal.repository.MealLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class MealLogService {

    private static final List<String> WEEK_DAYS = List.of(
            "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"
    );
    private static final List<String> MEAL_CATEGORIES = List.of("Desayuno", "Almuerzo", "Merienda", "Cena");

    private final MealLogRepository mealLogRepository;
    private final FoodRepository foodRepository;
    private final AuthService authService;
    private final NutritionService nutritionService;

    public MealLogService(
            MealLogRepository mealLogRepository,
            FoodRepository foodRepository,
            AuthService authService,
            NutritionService nutritionService
    ) {
        this.mealLogRepository = mealLogRepository;
        this.foodRepository = foodRepository;
        this.authService = authService;
        this.nutritionService = nutritionService;
    }

    public DailyNutritionSummaryDto getDailySummary(String email, LocalDate date) {
        User user = authService.getByEmail(email);
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<MealLog> logs = mealLogRepository.findByUserIdAndLogDateOrderByCreatedAtAsc(user.getId(), targetDate);

        List<MealLogItemDto> items = logs.stream().map(MealLogItemDto::from).toList();
        double cal = items.stream().mapToDouble(MealLogItemDto::calories).sum();
        double pro = items.stream().mapToDouble(MealLogItemDto::protein).sum();
        double carb = items.stream().mapToDouble(MealLogItemDto::carbs).sum();
        double fat = items.stream().mapToDouble(MealLogItemDto::fat).sum();

        MacroTargetsDto targets = nutritionService.calculateDailyTargets(user);
        MacroTargetsDto consumed = new MacroTargetsDto(Math.round(cal), Math.round(pro), Math.round(carb), Math.round(fat));
        MacroTargetsDto remaining = new MacroTargetsDto(
                Math.round(targets.calories() - cal),
                Math.round(targets.protein() - pro),
                Math.round(targets.carbs() - carb),
                Math.round(targets.fat() - fat)
        );

        return new DailyNutritionSummaryDto(targetDate, targets, consumed, remaining, items);
    }

    @Transactional
    public MealLogItemDto addMealLog(String email, MealLogRequest req) {
        User user = authService.getByEmail(email);
        Food food = foodRepository.findById(req.foodId())
                .orElseThrow(() -> new IllegalArgumentException("Alimento no encontrado"));

        MealLog log = new MealLog();
        log.setUser(user);
        log.setFood(food);
        log.setMealType(req.mealType());
        log.setLogDate(req.logDate());
        log.setServings(req.servings() != null && req.servings() > 0 ? req.servings() : 1.0);

        return MealLogItemDto.from(mealLogRepository.save(log));
    }

    @Transactional
    public void deleteMealLog(String email, Long id) {
        User user = authService.getByEmail(email);
        MealLog log = mealLogRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Registro de comida no encontrado"));
        mealLogRepository.delete(log);
    }

    public List<DailyMealPlanDto> generateWeeklyMealPlan(String email) {
        User user = authService.getByEmail(email);
        String diet = user.getDietPreference() != null ? user.getDietPreference() : "omnivoro";

        List<Food> matchingFoods = foodRepository.findByDietIgnoreCase(diet);
        if (matchingFoods.isEmpty()) {
            matchingFoods = foodRepository.findAllByOrderByNameAsc();
        }

        Map<String, List<Food>> byCategory = new HashMap<>();
        for (String cat : MEAL_CATEGORIES) {
            List<Food> catFoods = matchingFoods.stream()
                    .filter(f -> cat.equalsIgnoreCase(f.getCategory()))
                    .toList();
            byCategory.put(cat, catFoods);
        }

        List<DailyMealPlanDto> plan = new ArrayList<>();
        for (int i = 0; i < WEEK_DAYS.size(); i++) {
            List<Food> dayMeals = new ArrayList<>();
            for (String cat : MEAL_CATEGORIES) {
                List<Food> pool = byCategory.get(cat);
                if (pool != null && !pool.isEmpty()) {
                    dayMeals.add(pool.get(i % pool.size()));
                }
            }
            double totalCal = dayMeals.stream().mapToDouble(Food::getCalories).sum();
            plan.add(new DailyMealPlanDto(WEEK_DAYS.get(i), dayMeals, Math.round(totalCal)));
        }

        return plan;
    }
}
