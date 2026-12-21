# FitCal

Aplicación web full-stack de nutrición, contador de calorías/macronutrientes, recetario, planificación semanal y rutinas de entrenamiento.

## Stack Tecnológico

- **Backend (`/backend`):** Spring Boot 3.4, Java 17, Spring Security + JWT, Spring Data JPA, PostgreSQL 16, Flyway, OpenAPI/Swagger, SDK Mercado Pago.
- **Frontend (`/frontend`):** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts.
- **Infraestructura:** Docker Compose (PostgreSQL 16).

## Cómo iniciarlo en local

### 1. Levantar PostgreSQL con Docker
```bash
docker compose up -d
```

### 2. Iniciar el Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
- API disponible en: `http://localhost:8080/api`
- Swagger UI en: `http://localhost:8080/swagger-ui.html`

### 3. Iniciar el Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- App disponible en: `http://localhost:5173`

## Usuarios de prueba (precargados por Flyway)

- **Usuario:** `javier@gmail.com` / `12345678`
- **Admin:** `admin@gmail.com` / `1234`
