package com.fitcal.config;

import com.fitcal.model.Role;
import com.fitcal.model.User;
import com.fitcal.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DemoUserSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoUserSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase("javier@gmail.com")) {
            User demoUser = new User();
            demoUser.setEmail("javier@gmail.com");
            demoUser.setPassword(passwordEncoder.encode("12345678"));
            demoUser.setRole(Role.USER);
            demoUser.setFirstName("Juan");
            demoUser.setLastName("Pérez");
            demoUser.setGender("masculino");
            demoUser.setAge(25);
            demoUser.setWeightKg(70.0);
            demoUser.setHeightCm(175.0);
            demoUser.setActivityLevel("moderado");
            demoUser.setHealthGoal("mantener");
            demoUser.setDietPreference("vegetariano");
            demoUser.setDietaryRestrictions("Lácteos");
            demoUser.setAdditionalInfo("Objetivo: mejorar composición corporal");
            demoUser.setAvatarUrl("/uploads/logoLogin.png");
            demoUser.setIsPremium(false);
            userRepository.save(demoUser);
        }

        if (!userRepository.existsByEmailIgnoreCase("admin@gmail.com")) {
            User admin = new User();
            admin.setEmail("admin@gmail.com");
            admin.setPassword(passwordEncoder.encode("1234"));
            admin.setRole(Role.ADMIN);
            admin.setFirstName("Admin");
            admin.setLastName("FitCal");
            admin.setGender("masculino");
            admin.setAge(30);
            admin.setWeightKg(75.0);
            admin.setHeightCm(178.0);
            admin.setActivityLevel("moderado");
            admin.setHealthGoal("mantener");
            admin.setDietPreference("omnivoro");
            admin.setAvatarUrl("/uploads/foto_perfil.jpg");
            admin.setIsPremium(true);
            userRepository.save(admin);
        }
    }
}
