package com.fitcal.service;

import com.fitcal.dto.WorkoutTrackingDtos.*;
import com.fitcal.model.Exercise;
import com.fitcal.model.User;
import com.fitcal.model.WorkoutSession;
import com.fitcal.model.WorkoutSetLog;
import com.fitcal.repository.ExerciseRepository;
import com.fitcal.repository.WorkoutSessionRepository;
import com.fitcal.repository.WorkoutSetLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class WorkoutTrackingService {

    private final WorkoutSessionRepository sessionRepository;
    private final WorkoutSetLogRepository setLogRepository;
    private final ExerciseRepository exerciseRepository;
    private final AuthService authService;

    public WorkoutTrackingService(
            WorkoutSessionRepository sessionRepository,
            WorkoutSetLogRepository setLogRepository,
            ExerciseRepository exerciseRepository,
            AuthService authService
    ) {
        this.sessionRepository = sessionRepository;
        this.setLogRepository = setLogRepository;
        this.exerciseRepository = exerciseRepository;
        this.authService = authService;
    }

    @Transactional
    public SessionDetailDto startOrResumeSession(String email, StartSessionRequest req) {
        User user = authService.getByEmail(email);
        Optional<WorkoutSession> active = sessionRepository
                .findFirstByUserIdAndFinishedAtIsNullOrderByStartedAtDesc(user.getId());

        if (active.isPresent()) {
            if (req != null && req.forceNew()) {
                WorkoutSession prev = active.get();
                prev.setFinishedAt(LocalDateTime.now());
                sessionRepository.save(prev);
            } else {
                return buildSessionDetail(active.get(), user.getId());
            }
        }

        WorkoutSession session = new WorkoutSession();
        session.setUser(user);
        session.setRoutineName(req != null && req.routineName() != null && !req.routineName().isBlank()
                ? req.routineName().trim()
                : "Entrenamiento Libre");
        session.setDayOfWeek(req != null ? req.dayOfWeek() : null);
        session.setStartedAt(LocalDateTime.now());

        WorkoutSession saved = sessionRepository.save(session);
        return buildSessionDetail(saved, user.getId());
    }

    public SessionDetailDto getActiveSession(String email) {
        User user = authService.getByEmail(email);
        return sessionRepository.findFirstByUserIdAndFinishedAtIsNullOrderByStartedAtDesc(user.getId())
                .map(s -> buildSessionDetail(s, user.getId()))
                .orElse(null);
    }

    @Transactional
    public SetLogItemDto logSet(String email, Long sessionId, LogSetRequest req) {
        User user = authService.getByEmail(email);
        WorkoutSession session = sessionRepository.findByIdAndUserId(sessionId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Sesión de entrenamiento no encontrada"));
        Exercise exercise = exerciseRepository.findById(req.exerciseId())
                .orElseThrow(() -> new IllegalArgumentException("Ejercicio no encontrado"));

        LocalDateTime now = LocalDateTime.now();
        Optional<WorkoutSetLog> lastInSession = setLogRepository.findFirstBySessionIdOrderByLoggedAtDesc(session.getId());
        Integer restSeconds = lastInSession
                .map(prev -> (int) Math.max(0, Duration.between(prev.getLoggedAt(), now).getSeconds()))
                .orElse(null);

        List<WorkoutSetLog> existingInSession = setLogRepository.findBySessionIdOrderByLoggedAtAsc(session.getId());
        int setNumber = (int) existingInSession.stream()
                .filter(s -> s.getExercise().getId().equals(exercise.getId()))
                .count() + 1;

        // Check previous best 1RM before saving
        List<WorkoutSetLog> priorForExercise = setLogRepository
                .findByUserIdAndExerciseIdOrderByLoggedAtDesc(user.getId(), exercise.getId());
        double previousBest1Rm = priorForExercise.stream()
                .mapToDouble(this::estimate1Rm)
                .max()
                .orElse(0.0);

        WorkoutSetLog log = new WorkoutSetLog();
        log.setSession(session);
        log.setUser(user);
        log.setExercise(exercise);
        log.setSetNumber(setNumber);
        log.setWeightKg(req.weightKg());
        log.setReps(req.reps());
        log.setRestSecondsActual(restSeconds);
        log.setNotes(req.notes() != null && !req.notes().isBlank() ? req.notes().trim() : null);
        log.setLoggedAt(now);

        WorkoutSetLog saved = setLogRepository.save(log);
        boolean isPr = !priorForExercise.isEmpty() && estimate1Rm(saved) > previousBest1Rm;
        return SetLogItemDto.from(saved, isPr);
    }

    @Transactional
    public void deleteSet(String email, Long setId) {
        User user = authService.getByEmail(email);
        WorkoutSetLog log = setLogRepository.findByIdAndUserId(setId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Serie no encontrada"));
        setLogRepository.delete(log);
    }

    @Transactional
    public SessionDetailDto finishSession(String email, Long sessionId, FinishSessionRequest req) {
        User user = authService.getByEmail(email);
        WorkoutSession session = sessionRepository.findByIdAndUserId(sessionId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Sesión de entrenamiento no encontrada"));
        session.setFinishedAt(LocalDateTime.now());
        if (req != null && req.notes() != null) {
            session.setNotes(req.notes().trim());
        }
        WorkoutSession saved = sessionRepository.save(session);
        return buildSessionDetail(saved, user.getId());
    }

    public LastExercisePerformanceDto getLastPerformance(String email, Long exerciseId, Long excludeSessionId) {
        User user = authService.getByEmail(email);
        List<WorkoutSetLog> all = setLogRepository.findByUserIdAndExerciseIdOrderByLoggedAtDesc(user.getId(), exerciseId);

        double bestWeight = all.stream().mapToDouble(WorkoutSetLog::getWeightKg).max().orElse(0.0);
        double best1Rm = Math.round(all.stream().mapToDouble(this::estimate1Rm).max().orElse(0.0) * 10.0) / 10.0;

        List<WorkoutSetLog> filtered = all.stream()
                .filter(s -> excludeSessionId == null || !s.getSession().getId().equals(excludeSessionId))
                .toList();

        if (filtered.isEmpty()) {
            return new LastExercisePerformanceDto(exerciseId, null, List.of(), bestWeight, best1Rm);
        }

        Long lastSessionId = filtered.get(0).getSession().getId();
        LocalDate lastDate = filtered.get(0).getLoggedAt().toLocalDate();
        List<SetLogItemDto> lastSets = filtered.stream()
                .filter(s -> s.getSession().getId().equals(lastSessionId))
                .sorted(Comparator.comparing(WorkoutSetLog::getLoggedAt))
                .map(s -> SetLogItemDto.from(s, false))
                .toList();

        return new LastExercisePerformanceDto(exerciseId, lastDate, lastSets, bestWeight, best1Rm);
    }

    public List<ExerciseHistoryGroupDto> getHistory(String email, String category, Long exerciseId) {
        User user = authService.getByEmail(email);
        List<WorkoutSetLog> all = exerciseId != null
                ? setLogRepository.findByUserIdAndExerciseIdOrderByLoggedAtDesc(user.getId(), exerciseId)
                : setLogRepository.findByUserIdOrderByLoggedAtDesc(user.getId());

        if (category != null && !category.isBlank()) {
            all = all.stream()
                    .filter(s -> category.equalsIgnoreCase(s.getExercise().getCategory()))
                    .toList();
        }

        // Group by (sessionId + exerciseId) preserving latest-first order
        Map<String, List<WorkoutSetLog>> grouped = new LinkedHashMap<>();
        for (WorkoutSetLog log : all) {
            String key = log.getSession().getId() + "-" + log.getExercise().getId();
            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(log);
        }

        List<ExerciseHistoryGroupDto> groups = new ArrayList<>();
        for (List<WorkoutSetLog> list : grouped.values()) {
            list.sort(Comparator.comparing(WorkoutSetLog::getLoggedAt));
            WorkoutSetLog first = list.get(0);
            List<SetLogItemDto> dtos = list.stream().map(s -> SetLogItemDto.from(s, false)).toList();
            double totalVol = Math.round(dtos.stream().mapToDouble(SetLogItemDto::volumeKg).sum() * 10.0) / 10.0;
            double maxWeight = dtos.stream().mapToDouble(SetLogItemDto::weightKg).max().orElse(0.0);
            double best1Rm = dtos.stream().mapToDouble(SetLogItemDto::estimated1Rm).max().orElse(0.0);

            groups.add(new ExerciseHistoryGroupDto(
                    first.getSession().getId(),
                    first.getLoggedAt().toLocalDate(),
                    first.getExercise(),
                    totalVol,
                    maxWeight,
                    best1Rm,
                    dtos
            ));
        }

        return groups;
    }

    public WorkoutStatsResponse getProgressStats(String email, Long requestedExerciseId) {
        User user = authService.getByEmail(email);
        List<WorkoutSession> sessions = sessionRepository.findByUserIdOrderByStartedAtDesc(user.getId());
        List<WorkoutSetLog> allSets = setLogRepository.findByUserIdOrderByLoggedAtDesc(user.getId());

        LocalDate today = LocalDate.now();
        LocalDate startOfWeek = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate thirtyDaysAgo = today.minusDays(30);

        int sessionsThisWeek = (int) sessions.stream()
                .filter(s -> !s.getStartedAt().toLocalDate().isBefore(startOfWeek))
                .count();

        int activeDaysLast30 = (int) allSets.stream()
                .map(s -> s.getLoggedAt().toLocalDate())
                .filter(d -> !d.isBefore(thirtyDaysAgo))
                .distinct()
                .count();

        double totalVolume = Math.round(allSets.stream()
                .mapToDouble(s -> s.getWeightKg() * s.getReps())
                .sum() * 10.0) / 10.0;

        int avgRest = (int) Math.round(allSets.stream()
                .map(WorkoutSetLog::getRestSecondsActual)
                .filter(r -> r != null && r > 0 && r <= 1200)
                .mapToInt(Integer::intValue)
                .average()
                .orElse(0.0));

        // Weekly volume for last 8 weeks
        DateTimeFormatter weekFmt = DateTimeFormatter.ofPattern("dd/MM");
        List<WeeklyVolumePointDto> weeklyVolume = new ArrayList<>();
        for (int w = 7; w >= 0; w--) {
            LocalDate wkStart = startOfWeek.minusWeeks(w);
            LocalDate wkEnd = wkStart.plusDays(6);
            List<WorkoutSetLog> wkSets = allSets.stream()
                    .filter(s -> {
                        LocalDate d = s.getLoggedAt().toLocalDate();
                        return !d.isBefore(wkStart) && !d.isAfter(wkEnd);
                    })
                    .toList();
            double wkVol = Math.round(wkSets.stream().mapToDouble(s -> s.getWeightKg() * s.getReps()).sum());
            int wkSessions = (int) wkSets.stream().map(s -> s.getSession().getId()).distinct().count();
            weeklyVolume.add(new WeeklyVolumePointDto(wkStart.format(weekFmt), wkVol, wkSets.size(), wkSessions));
        }

        // Muscle distribution
        Map<String, List<WorkoutSetLog>> byMuscle = allSets.stream()
                .collect(Collectors.groupingBy(s -> s.getExercise().getCategory()));
        List<MuscleVolumeDto> muscleDistribution = byMuscle.entrySet().stream()
                .map(e -> new MuscleVolumeDto(
                        e.getKey(),
                        e.getValue().size(),
                        Math.round(e.getValue().stream().mapToDouble(s -> s.getWeightKg() * s.getReps()).sum())
                ))
                .sorted(Comparator.comparingInt(MuscleVolumeDto::sets).reversed())
                .toList();

        // Tracked exercises summary
        Map<Long, List<WorkoutSetLog>> byExercise = allSets.stream()
                .collect(Collectors.groupingBy(s -> s.getExercise().getId()));
        List<TrackedExerciseSummaryDto> trackedExercises = byExercise.values().stream()
                .map(list -> {
                    Exercise ex = list.get(0).getExercise();
                    WorkoutSetLog best1RmSet = list.stream()
                            .max(Comparator.comparingDouble(this::estimate1Rm))
                            .orElse(list.get(0));
                    double bestWeight = list.stream().mapToDouble(WorkoutSetLog::getWeightKg).max().orElse(0.0);
                    double best1Rm = Math.round(estimate1Rm(best1RmSet) * 10.0) / 10.0;
                    LocalDate lastDate = list.stream()
                            .map(s -> s.getLoggedAt().toLocalDate())
                            .max(LocalDate::compareTo)
                            .orElse(today);
                    String bestLabel = formatWeight(best1RmSet.getWeightKg()) + "kg × " + best1RmSet.getReps();
                    return new TrackedExerciseSummaryDto(
                            ex.getId(),
                            ex.getName(),
                            ex.getCategory(),
                            list.size(),
                            bestWeight,
                            best1Rm,
                            bestLabel,
                            lastDate
                    );
                })
                .sorted(Comparator.comparingInt(TrackedExerciseSummaryDto::totalSets).reversed())
                .toList();

        Long selectedExId = requestedExerciseId != null
                ? requestedExerciseId
                : (trackedExercises.isEmpty() ? null : trackedExercises.get(0).exerciseId());

        List<ExerciseProgressPointDto> progression = new ArrayList<>();
        if (selectedExId != null && byExercise.containsKey(selectedExId)) {
            Map<LocalDate, List<WorkoutSetLog>> byDate = byExercise.get(selectedExId).stream()
                    .collect(Collectors.groupingBy(s -> s.getLoggedAt().toLocalDate(), TreeMap::new, Collectors.toList()));
            DateTimeFormatter dayFmt = DateTimeFormatter.ofPattern("dd/MM");
            for (Map.Entry<LocalDate, List<WorkoutSetLog>> entry : byDate.entrySet()) {
                List<WorkoutSetLog> daySets = entry.getValue();
                double maxW = daySets.stream().mapToDouble(WorkoutSetLog::getWeightKg).max().orElse(0.0);
                WorkoutSetLog bestSet = daySets.stream()
                        .max(Comparator.comparingDouble(this::estimate1Rm))
                        .orElse(daySets.get(0));
                double e1rm = Math.round(estimate1Rm(bestSet) * 10.0) / 10.0;
                double vol = Math.round(daySets.stream().mapToDouble(s -> s.getWeightKg() * s.getReps()).sum());
                String label = formatWeight(bestSet.getWeightKg()) + "kg × " + bestSet.getReps();
                progression.add(new ExerciseProgressPointDto(entry.getKey().format(dayFmt), maxW, e1rm, vol, label));
            }
        }

        return new WorkoutStatsResponse(
                sessions.size(),
                sessionsThisWeek,
                activeDaysLast30,
                allSets.size(),
                totalVolume,
                avgRest,
                weeklyVolume,
                muscleDistribution,
                trackedExercises,
                selectedExId,
                progression
        );
    }

    private SessionDetailDto buildSessionDetail(WorkoutSession session, Long userId) {
        List<WorkoutSetLog> sets = setLogRepository.findBySessionIdOrderByLoggedAtAsc(session.getId());
        List<SetLogItemDto> dtos = sets.stream().map(s -> SetLogItemDto.from(s, false)).toList();
        return SessionDetailDto.from(session, dtos);
    }

    private double estimate1Rm(WorkoutSetLog log) {
        return log.getWeightKg() * (1.0 + log.getReps() / 30.0);
    }

    private String formatWeight(double w) {
        return w == Math.floor(w) ? String.valueOf((long) w) : String.valueOf(w);
    }
}
