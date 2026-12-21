package com.fitcal.repository;

import com.fitcal.model.Food;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Long> {

    @Query("SELECT f FROM Food f WHERE LOWER(f.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(f.category) LIKE LOWER(CONCAT('%', :q, '%')) ORDER BY f.name ASC")
    List<Food> search(@Param("q") String query);

    List<Food> findByDietIgnoreCase(String diet);

    List<Food> findByCategoryIgnoreCase(String category);

    List<Food> findAllByOrderByNameAsc();
}
