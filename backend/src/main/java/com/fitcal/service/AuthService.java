package com.fitcal.service;

import com.fitcal.dto.AuthDtos.*;
import com.fitcal.model.Role;
import com.fitcal.model.User;
import com.fitcal.repository.UserRepository;
import com.fitcal.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final NutritionService nutritionService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            NutritionService nutritionService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.nutritionService = nutritionService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw new IllegalArgumentException("Ya existe una cuenta registrada con ese email");
        }

        User user = new User();
        user.setEmail(req.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(Role.USER);
        user.setFirstName(req.firstName().trim());
        user.setLastName(req.lastName() != null ? req.lastName().trim() : "");
        user.setGender(req.gender() != null ? req.gender() : "masculino");
        user.setAge(req.age() != null ? req.age() : 25);
        user.setWeightKg(req.weightKg() != null ? req.weightKg() : 70.0);
        user.setHeightCm(req.heightCm() != null ? req.heightCm() : 175.0);
        user.setActivityLevel(req.activityLevel() != null ? req.activityLevel() : "moderado");
        user.setHealthGoal(req.healthGoal() != null ? req.healthGoal() : "mantener");
        user.setDietPreference(req.dietPreference() != null ? req.dietPreference() : "omnivoro");
        user.setIsPremium(false);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, toProfileDto(saved));
    }

    public AuthResponse login(LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim().toLowerCase(), req.password())
        );

        User user = getByEmail(req.email());
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toProfileDto(user));
    }

    public User getByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    }

    public UserProfileDto toProfileDto(User user) {
        double bmi = nutritionService.calculateBmiValue(user.getWeightKg(), user.getHeightCm());
        String classification = nutritionService.classifyBmi(user.getGender(), bmi);
        return UserProfileDto.from(user, bmi, classification);
    }
}
