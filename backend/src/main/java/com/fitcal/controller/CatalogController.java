package com.fitcal.controller;

import com.fitcal.dto.CatalogDtos.ExerciseRequest;
import com.fitcal.model.Exercise;
import com.fitcal.model.Food;
import com.fitcal.model.Recipe;
import com.fitcal.repository.ExerciseRepository;
import com.fitcal.repository.FoodRepository;
import com.fitcal.repository.RecipeRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final FoodRepository foodRepository;
    private final RecipeRepository recipeRepository;
    private final ExerciseRepository exerciseRepository;

    public CatalogController(
            FoodRepository foodRepository,
            RecipeRepository recipeRepository,
            ExerciseRepository exerciseRepository
    ) {
        this.foodRepository = foodRepository;
        this.recipeRepository = recipeRepository;
        this.exerciseRepository = exerciseRepository;
    }

    @GetMapping("/foods")
    public List<Food> listFoods(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String diet,
            @RequestParam(required = false) String category
    ) {
        List<Food> results = (q != null && !q.isBlank())
                ? foodRepository.search(q.trim())
                : foodRepository.findAllByOrderByNameAsc();

        if (diet != null && !diet.isBlank()) {
            results = results.stream().filter(f -> diet.equalsIgnoreCase(f.getDiet())).toList();
        }
        if (category != null && !category.isBlank()) {
            results = results.stream().filter(f -> category.equalsIgnoreCase(f.getCategory())).toList();
        }
        return results;
    }

    @GetMapping("/recipes")
    public List<Recipe> listRecipes(@RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) {
            return recipeRepository.search(q.trim());
        }
        return recipeRepository.findAllByOrderByNameAsc();
    }

    @GetMapping("/recipes/{id}")
    public Recipe getRecipe(@PathVariable Long id) {
        return recipeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Receta no encontrada"));
    }

    @GetMapping("/exercises")
    public List<Exercise> listExercises(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category
    ) {
        List<Exercise> results = (q != null && !q.isBlank())
                ? exerciseRepository.search(q.trim())
                : exerciseRepository.findAllByOrderByNameAsc();

        if (category != null && !category.isBlank()) {
            results = results.stream().filter(e -> category.equalsIgnoreCase(e.getCategory())).toList();
        }
        return results;
    }

    @GetMapping("/exercises/categories")
    public List<String> listExerciseCategories() {
        return exerciseRepository.findDistinctCategories();
    }

    @PostMapping("/exercises")
    @ResponseStatus(HttpStatus.CREATED)
    public Exercise createCustomExercise(@Valid @RequestBody ExerciseRequest req) {
        Exercise exercise = new Exercise();
        exercise.setName(req.name().trim());
        exercise.setCategory(req.category().trim());
        exercise.setImageUrl(req.imageUrl());
        return exerciseRepository.save(exercise);
    }
}
