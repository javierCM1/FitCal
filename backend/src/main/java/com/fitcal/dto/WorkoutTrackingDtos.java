package com.fitcal.dto;

import com.fitcal.model.Exercise;
import com.fitcal.model.WorkoutSession;
import com.fitcal.model.WorkoutSetLog;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class WorkoutTrackingDtos {
    private WorkoutTrackingDtos() {}

    public record StartSessionRequest(
            String routineName,
            String dayOfWeek,
            boolean forceNew
    ) {}

    public record FinishSessionRequest(
            String notes
    ) {}

    public record LogSetRequest(
            @NotNull Long exerciseId,
            @NotNull @PositiveOrZero Double weightKg,
            @NotNull @Positive Integer reps,
            String notes
    ) {}

    public record SetLogItemDto(
            Long id,
            Long sessionId,
            int setNumber,
            double weightKg,
            int reps,
            double volumeKg,
            double estimated1Rm,
            Integer restSecondsActual,
            String notes,
            LocalDateTime loggedAt,
            boolean isPr,
            Exercise exercise
    ) {
        public static SetLogItemDto from(WorkoutSetLog log, boolean isPr) {
            double vol = Math.round(log.getWeightKg() * log.getReps() * 10.0) / 10.0;
            double e1rm = Math.round(log.getWeightKg() * (1.0 + log.getReps() / 30.0) * 10.0) / 10.0;
            return new SetLogItemDto(
                    log.getId(),
                    log.getSession().getId(),
                    log.getSetNumber(),
                    log.getWeightKg(),
                    log.getReps(),
                    vol,
                    e1rm,
                    log.getRestSecondsActual(),
                    log.getNotes(),
                    log.getLoggedAt(),
                    isPr,
                    log.getExercise()
            );
        }
    }

    public record SessionDetailDto(
            Long id,
            String routineName,
            String dayOfWeek,
            LocalDateTime startedAt,
            LocalDateTime finishedAt,
            String notes,
            long durationMinutes,
            int totalSets,
            double totalVolumeKg,
            LocalDateTime lastSetLoggedAt,
            List<SetLogItemDto> sets
    ) {
        public static SessionDetailDto from(WorkoutSession session, List<SetLogItemDto> sets) {
            LocalDateTime end = session.getFinishedAt() != null ? session.getFinishedAt() : LocalDateTime.now();
            long minutes = Math.max(0, java.time.Duration.between(session.getStartedAt(), end).toMinutes());
            double totalVol = Math.round(sets.stream().mapToDouble(SetLogItemDto::volumeKg).sum() * 10.0) / 10.0;
            LocalDateTime lastAt = sets.isEmpty() ? null : sets.get(sets.size() - 1).loggedAt();
            return new SessionDetailDto(
                    session.getId(),
                    session.getRoutineName(),
                    session.getDayOfWeek(),
                    session.getStartedAt(),
                    session.getFinishedAt(),
                    session.getNotes(),
                    minutes,
                    sets.size(),
                    totalVol,
                    lastAt,
                    sets
            );
        }
    }

    public record LastExercisePerformanceDto(
            Long exerciseId,
            LocalDate lastDate,
            List<SetLogItemDto> lastSets,
            double bestWeightKg,
            double bestEstimated1Rm
    ) {}

    public record ExerciseHistoryGroupDto(
            Long sessionId,
            LocalDate date,
            Exercise exercise,
            double totalVolumeKg,
            double maxWeightKg,
            double bestEstimated1Rm,
            List<SetLogItemDto> sets
    ) {}

    public record WeeklyVolumePointDto(
            String weekLabel,
            double volumeKg,
            int sets,
            int sessions
    ) {}

    public record MuscleVolumeDto(
            String muscle,
            int sets,
            double volumeKg
    ) {}

    public record TrackedExerciseSummaryDto(
            Long exerciseId,
            String name,
            String category,
            int totalSets,
            double bestWeightKg,
            double bestEstimated1Rm,
            String bestSetLabel,
            LocalDate lastTrainedDate
    ) {}

    public record ExerciseProgressPointDto(
            String date,
            double maxWeightKg,
            double estimated1Rm,
            double sessionVolumeKg,
            String bestSetLabel
    ) {}

    public record WorkoutStatsResponse(
            int totalSessions,
            int sessionsThisWeek,
            int activeDaysLast30,
            int totalSetsLogged,
            double totalVolumeKg,
            int averageRestSeconds,
            List<WeeklyVolumePointDto> weeklyVolume,
            List<MuscleVolumeDto> muscleDistribution,
            List<TrackedExerciseSummaryDto> trackedExercises,
            Long selectedExerciseId,
            List<ExerciseProgressPointDto> exerciseProgression
    ) {}
}
