package com.fitcal.controller;

import com.fitcal.dto.CatalogDtos.ExerciseRequest;
import com.fitcal.dto.CatalogDtos.FoodRequest;
import com.fitcal.dto.CatalogDtos.RecipeRequest;
import com.fitcal.model.Exercise;
import com.fitcal.model.Food;
import com.fitcal.model.Recipe;
import com.fitcal.repository.ExerciseRepository;
import com.fitcal.repository.FoodRepository;
import com.fitcal.repository.RecipeRepository;
import com.fitcal.service.ImageStorageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final FoodRepository foodRepository;
    private final RecipeRepository recipeRepository;
    private final ExerciseRepository exerciseRepository;
    private final ImageStorageService imageStorageService;

    public AdminController(
            FoodRepository foodRepository,
            RecipeRepository recipeRepository,
            ExerciseRepository exerciseRepository,
            ImageStorageService imageStorageService
    ) {
        this.foodRepository = foodRepository;
        this.recipeRepository = recipeRepository;
        this.exerciseRepository = exerciseRepository;
        this.imageStorageService = imageStorageService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "misc") String folder
    ) throws IOException {
        String url = imageStorageService.store(file, folder);
        return Map.of("url", url);
    }

    // --- Foods ---
    @PostMapping("/foods")
    @ResponseStatus(HttpStatus.CREATED)
    public Food createFood(@Valid @RequestBody FoodRequest req) {
        Food food = new Food();
        applyFood(food, req);
        return foodRepository.save(food);
    }

    @PutMapping("/foods/{id}")
    public Food updateFood(@PathVariable Long id, @Valid @RequestBody FoodRequest req) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Alimento no encontrado"));
        applyFood(food, req);
        return foodRepository.save(food);
    }

    @DeleteMapping("/foods/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFood(@PathVariable Long id) {
        foodRepository.deleteById(id);
    }

    // --- Recipes ---
    @PostMapping("/recipes")
    @ResponseStatus(HttpStatus.CREATED)
    public Recipe createRecipe(@Valid @RequestBody RecipeRequest req) {
        Recipe recipe = new Recipe();
        applyRecipe(recipe, req);
        return recipeRepository.save(recipe);
    }

    @PutMapping("/recipes/{id}")
    public Recipe updateRecipe(@PathVariable Long id, @Valid @RequestBody RecipeRequest req) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Receta no encontrada"));
        applyRecipe(recipe, req);
        return recipeRepository.save(recipe);
    }

    @DeleteMapping("/recipes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecipe(@PathVariable Long id) {
        recipeRepository.deleteById(id);
    }

    // --- Exercises ---
    @PostMapping("/exercises")
    @ResponseStatus(HttpStatus.CREATED)
    public Exercise createExercise(@Valid @RequestBody ExerciseRequest req) {
        Exercise exercise = new Exercise();
        applyExercise(exercise, req);
        return exerciseRepository.save(exercise);
    }

    @PutMapping("/exercises/{id}")
    public Exercise updateExercise(@PathVariable Long id, @Valid @RequestBody ExerciseRequest req) {
        Exercise exercise = exerciseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ejercicio no encontrado"));
        applyExercise(exercise, req);
        return exerciseRepository.save(exercise);
    }

    @DeleteMapping("/exercises/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExercise(@PathVariable Long id) {
        exerciseRepository.deleteById(id);
    }

    private void applyFood(Food food, FoodRequest req) {
        food.setName(req.name().trim());
        food.setCalories(req.calories());
        food.setProtein(req.protein());
        food.setFat(req.fat());
        food.setCarbs(req.carbs());
        food.setCategory(req.category().trim());
        food.setServingSize(req.servingSize());
        food.setDiet(req.diet());
    }

    private void applyRecipe(Recipe recipe, RecipeRequest req) {
        recipe.setName(req.name().trim());
        recipe.setIngredients(req.ingredients().trim());
        recipe.setPreparation(req.preparation().trim());
        recipe.setPrepTimeMinutes(req.prepTimeMinutes());
        recipe.setCalories(req.calories());
        recipe.setImageUrl(req.imageUrl());
    }

    private void applyExercise(Exercise exercise, ExerciseRequest req) {
        exercise.setName(req.name().trim());
        exercise.setCategory(req.category().trim());
        exercise.setImageUrl(req.imageUrl());
    }
}
