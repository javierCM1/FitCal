package com.fitcal.controller;

import com.fitcal.dto.WorkoutTrackingDtos.*;
import com.fitcal.service.WorkoutTrackingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class WorkoutTrackingController {

    private final WorkoutTrackingService trackingService;

    public WorkoutTrackingController(WorkoutTrackingService trackingService) {
        this.trackingService = trackingService;
    }

    @PostMapping("/workout-sessions/start")
    @ResponseStatus(HttpStatus.CREATED)
    public SessionDetailDto startSession(
            Authentication auth,
            @RequestBody(required = false) StartSessionRequest request
    ) {
        return trackingService.startOrResumeSession(auth.getName(), request);
    }

    @GetMapping("/workout-sessions/active")
    public ResponseEntity<SessionDetailDto> getActiveSession(Authentication auth) {
        SessionDetailDto active = trackingService.getActiveSession(auth.getName());
        return active != null ? ResponseEntity.ok(active) : ResponseEntity.noContent().build();
    }

    @PostMapping("/workout-sessions/{sessionId}/sets")
    @ResponseStatus(HttpStatus.CREATED)
    public SetLogItemDto logSet(
            Authentication auth,
            @PathVariable Long sessionId,
            @Valid @RequestBody LogSetRequest request
    ) {
        return trackingService.logSet(auth.getName(), sessionId, request);
    }

    @DeleteMapping("/workout-sessions/sets/{setId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSet(Authentication auth, @PathVariable Long setId) {
        trackingService.deleteSet(auth.getName(), setId);
    }

    @PostMapping("/workout-sessions/{sessionId}/finish")
    public SessionDetailDto finishSession(
            Authentication auth,
            @PathVariable Long sessionId,
            @RequestBody(required = false) FinishSessionRequest request
    ) {
        return trackingService.finishSession(auth.getName(), sessionId, request);
    }

    @GetMapping("/workout-sessions/last-performance/{exerciseId}")
    public LastExercisePerformanceDto getLastPerformance(
            Authentication auth,
            @PathVariable Long exerciseId,
            @RequestParam(required = false) Long excludeSessionId
    ) {
        return trackingService.getLastPerformance(auth.getName(), exerciseId, excludeSessionId);
    }

    @GetMapping("/workout-sessions/history")
    public List<ExerciseHistoryGroupDto> getHistory(
            Authentication auth,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long exerciseId
    ) {
        return trackingService.getHistory(auth.getName(), category, exerciseId);
    }

    @GetMapping("/workout-stats")
    public WorkoutStatsResponse getStats(
            Authentication auth,
            @RequestParam(required = false) Long exerciseId
    ) {
        return trackingService.getProgressStats(auth.getName(), exerciseId);
    }
}
