package com.fitcal.repository;

import com.fitcal.model.Exercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

    @Query("SELECT e FROM Exercise e WHERE LOWER(e.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(e.category) LIKE LOWER(CONCAT('%', :q, '%')) ORDER BY e.name ASC")
    List<Exercise> search(@Param("q") String query);

    List<Exercise> findByCategoryIgnoreCaseOrderByNameAsc(String category);

    List<Exercise> findAllByOrderByNameAsc();

    @Query("SELECT DISTINCT e.category FROM Exercise e ORDER BY e.category ASC")
    List<String> findDistinctCategories();
}
