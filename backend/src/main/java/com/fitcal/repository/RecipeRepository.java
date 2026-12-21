package com.fitcal.repository;

import com.fitcal.model.Recipe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    @Query("SELECT r FROM Recipe r WHERE LOWER(r.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(r.ingredients) LIKE LOWER(CONCAT('%', :q, '%')) ORDER BY r.name ASC")
    List<Recipe> search(@Param("q") String query);

    List<Recipe> findAllByOrderByNameAsc();
}
