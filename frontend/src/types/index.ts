export interface UserProfile {
  id: number;
  email: string;
  role: 'USER' | 'ADMIN';
  firstName: string;
  lastName: string;
  gender: string;
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: string;
  healthGoal: string;
  dietPreference: string;
  dietaryRestrictions?: string;
  additionalInfo?: string;
  avatarUrl?: string;
  isPremium: boolean;
  bmi: number;
  bmiClassification: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface BmiResponse {
  bmi: number;
  classification: string;
  bmr: number;
  dailyTargets: MacroTargets;
}

export interface Food {
  id: number;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  category: string;
  servingSize: string;
  diet: string;
}

export interface Recipe {
  id: number;
  name: string;
  ingredients: string;
  preparation: string;
  prepTimeMinutes: number;
  calories: number;
  imageUrl?: string;
}

export interface Exercise {
  id: number;
  name: string;
  category: string;
  imageUrl?: string;
}

export interface MealLogItem {
  id: number;
  logDate: string;
  mealType: string;
  servings: number;
  foodId: number;
  foodName: string;
  category: string;
  servingSize: string;
  diet: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyNutritionSummary {
  date: string;
  targets: MacroTargets;
  consumed: MacroTargets;
  remaining: MacroTargets;
  items: MealLogItem[];
}

export interface DailyMealPlan {
  day: string;
  meals: Food[];
  totalCalories: number;
}

export interface WorkoutLogItem {
  id: number;
  routineName: string;
  dayOfWeek: string;
  sets: number;
  reps: number;
  restMinutes: number;
  isTemplate: boolean;
  exercise: Exercise;
}

export interface WorkoutRoutineResponse {
  routineName: string;
  selectedDay: string;
  isPremiumRoutine: boolean;
  locked: boolean;
  activeDays: string[];
  exercises: WorkoutLogItem[];
}

export interface CheckoutPreferenceResponse {
  preferenceId: string;
  initPoint?: string;
  demoMode: boolean;
  message: string;
}

export interface SetLogItem {
  id: number;
  sessionId: number;
  setNumber: number;
  weightKg: number;
  reps: number;
  volumeKg: number;
  estimated1Rm: number;
  restSecondsActual: number | null;
  notes?: string | null;
  loggedAt: string;
  isPr: boolean;
  exercise: Exercise;
}

export interface WorkoutSessionDetail {
  id: number;
  routineName: string;
  dayOfWeek?: string | null;
  startedAt: string;
  finishedAt?: string | null;
  notes?: string | null;
  durationMinutes: number;
  totalSets: number;
  totalVolumeKg: number;
  lastSetLoggedAt?: string | null;
  sets: SetLogItem[];
}

export interface LastExercisePerformance {
  exerciseId: number;
  lastDate?: string | null;
  lastSets: SetLogItem[];
  bestWeightKg: number;
  bestEstimated1Rm: number;
}

export interface ExerciseHistoryGroup {
  sessionId: number;
  date: string;
  exercise: Exercise;
  totalVolumeKg: number;
  maxWeightKg: number;
  bestEstimated1Rm: number;
  sets: SetLogItem[];
}

export interface WeeklyVolumePoint {
  weekLabel: string;
  volumeKg: number;
  sets: number;
  sessions: number;
}

export interface MuscleVolume {
  muscle: string;
  sets: number;
  volumeKg: number;
}

export interface TrackedExerciseSummary {
  exerciseId: number;
  name: string;
  category: string;
  totalSets: number;
  bestWeightKg: number;
  bestEstimated1Rm: number;
  bestSetLabel: string;
  lastTrainedDate: string;
}

export interface ExerciseProgressPoint {
  date: string;
  maxWeightKg: number;
  estimated1Rm: number;
  sessionVolumeKg: number;
  bestSetLabel: string;
}

export interface WorkoutStatsResponse {
  totalSessions: number;
  sessionsThisWeek: number;
  activeDaysLast30: number;
  totalSetsLogged: number;
  totalVolumeKg: number;
  averageRestSeconds: number;
  weeklyVolume: WeeklyVolumePoint[];
  muscleDistribution: MuscleVolume[];
  trackedExercises: TrackedExerciseSummary[];
  selectedExerciseId?: number | null;
  exerciseProgression: ExerciseProgressPoint[];
}
