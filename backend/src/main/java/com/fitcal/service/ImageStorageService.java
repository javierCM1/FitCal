package com.fitcal.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class ImageStorageService {

    private final Path rootDir;

    public ImageStorageService(@Value("${app.uploads.dir:uploads}") String uploadsDir) {
        this.rootDir = Paths.get(uploadsDir).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file, String subfolder) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("El archivo de imagen está vacío");
        }
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "image.png";
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0) {
            ext = original.substring(dot).replaceAll("[^a-zA-Z0-9.]", "");
        }
        String filename = UUID.randomUUID() + (ext.isEmpty() ? ".png" : ext);
        Path targetDir = subfolder != null && !subfolder.isBlank() ? rootDir.resolve(subfolder) : rootDir;
        Files.createDirectories(targetDir);
        Path target = targetDir.resolve(filename);
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        return subfolder != null && !subfolder.isBlank()
                ? "/uploads/" + subfolder + "/" + filename
                : "/uploads/" + filename;
    }
}
