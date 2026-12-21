package com.fitcal.dto;

import com.fitcal.model.User;
import jakarta.validation.constraints.*;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 4, message = "La contraseña debe tener al menos 4 caracteres") String password,
            @NotBlank String firstName,
            String lastName,
            String gender,
            @Min(12) @Max(120) Integer age,
            @Positive Double weightKg,
            @Positive Double heightCm,
            String activityLevel,
            String healthGoal,
            String dietPreference
    ) {}

    public record UpdateProfileRequest(
            @NotBlank String firstName,
            String lastName,
            String gender,
            @Min(12) @Max(120) Integer age,
            @Positive Double weightKg,
            @Positive Double heightCm,
            String activityLevel,
            String healthGoal,
            String dietPreference,
            String dietaryRestrictions,
            String additionalInfo
    ) {}

    public record UserProfileDto(
            Long id,
            String email,
            String role,
            String firstName,
            String lastName,
            String gender,
            Integer age,
            Double weightKg,
            Double heightCm,
            String activityLevel,
            String healthGoal,
            String dietPreference,
            String dietaryRestrictions,
            String additionalInfo,
            String avatarUrl,
            Boolean isPremium,
            Double bmi,
            String bmiClassification
    ) {
        public static UserProfileDto from(User u, Double bmi, String bmiClassification) {
            return new UserProfileDto(
                    u.getId(),
                    u.getEmail(),
                    u.getRole().name(),
                    u.getFirstName(),
                    u.getLastName(),
                    u.getGender(),
                    u.getAge(),
                    u.getWeightKg(),
                    u.getHeightCm(),
                    u.getActivityLevel(),
                    u.getHealthGoal(),
                    u.getDietPreference(),
                    u.getDietaryRestrictions(),
                    u.getAdditionalInfo(),
                    u.getAvatarUrl(),
                    Boolean.TRUE.equals(u.getIsPremium()),
                    bmi,
                    bmiClassification
            );
        }
    }

    public record AuthResponse(
            String token,
            UserProfileDto user
    ) {}
}
