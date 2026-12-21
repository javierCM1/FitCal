package com.fitcal.service;

import com.fitcal.dto.AuthDtos.UpdateProfileRequest;
import com.fitcal.dto.AuthDtos.UserProfileDto;
import com.fitcal.model.User;
import com.fitcal.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final AuthService authService;
    private final ImageStorageService imageStorageService;

    public ProfileService(UserRepository userRepository, AuthService authService, ImageStorageService imageStorageService) {
        this.userRepository = userRepository;
        this.authService = authService;
        this.imageStorageService = imageStorageService;
    }

    public UserProfileDto getProfile(String email) {
        return authService.toProfileDto(authService.getByEmail(email));
    }

    @Transactional
    public UserProfileDto updateProfile(String email, UpdateProfileRequest req) {
        User user = authService.getByEmail(email);
        user.setFirstName(req.firstName().trim());
        if (req.lastName() != null) user.setLastName(req.lastName().trim());
        if (req.gender() != null) user.setGender(req.gender());
        if (req.age() != null) user.setAge(req.age());
        if (req.weightKg() != null) user.setWeightKg(req.weightKg());
        if (req.heightCm() != null) user.setHeightCm(req.heightCm());
        if (req.activityLevel() != null) user.setActivityLevel(req.activityLevel());
        if (req.healthGoal() != null) user.setHealthGoal(req.healthGoal());
        if (req.dietPreference() != null) user.setDietPreference(req.dietPreference());
        user.setDietaryRestrictions(req.dietaryRestrictions());
        user.setAdditionalInfo(req.additionalInfo());

        return authService.toProfileDto(userRepository.save(user));
    }

    @Transactional
    public UserProfileDto updateAvatar(String email, MultipartFile file) throws IOException {
        User user = authService.getByEmail(email);
        String url = imageStorageService.store(file, "avatars");
        user.setAvatarUrl(url);
        return authService.toProfileDto(userRepository.save(user));
    }

    @Transactional
    public UserProfileDto setPremium(String email, boolean premium) {
        User user = authService.getByEmail(email);
        user.setIsPremium(premium);
        return authService.toProfileDto(userRepository.save(user));
    }
}
