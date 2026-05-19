import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, longtext } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Workout plan structure
 * Stores the 5-day hypertrophy plan with exercises
 */
export const workoutDays = mysqlTable("workout_days", {
  id: int("id").autoincrement().primaryKey(),
  dayNumber: int("day_number").notNull(), // 1-5
  dayName: varchar("day_name", { length: 100 }).notNull(), // e.g., "Push (Pectoral y HSPU)"
  focus: text("focus").notNull(), // e.g., "Pectoral, Hombro, Tríceps"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const exercises = mysqlTable("exercises", {
  id: int("id").autoincrement().primaryKey(),
  workoutDayId: int("workout_day_id").notNull(),
  orderIndex: int("order_index").notNull(), // Order in the workout
  name: varchar("name", { length: 200 }).notNull(),
  sets: int("sets").notNull(),
  reps: varchar("reps", { length: 50 }).notNull(), // e.g., "6-8", "5-10 seg"
  rir: varchar("rir", { length: 20 }).notNull(), // e.g., "1-2"
  notes: text("notes"), // e.g., "Hacer primero. Descanso 90-120s."
  isSuperset: int("is_superset").default(0).notNull(), // 0 or 1 (boolean)
  alternativeExerciseId: int("alternative_exercise_id"), // ID of alternative exercise
  alternativeName: varchar("alternative_name", { length: 200 }), // Name of alternative
  targetMuscle: varchar("target_muscle", { length: 100 }), // Target muscle group
  // CALISTENIA: Define si el ejercicio se mide en Reps, Tiempo o Distancia
  metricType: varchar("metric_type", { length: 20 }).default("reps"), // 'reps', 'time', 'distance'
  // FASE 3: Media References
  imageUrl: text("image_url"), // URL to exercise reference image
  videoUrl: text("video_url"), // URL to exercise reference video
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/**
 * Progress tracking
 * Stores user's workout sessions and exercise performance
 */
export const workoutSessions = mysqlTable("workout_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  workoutDayId: int("workout_day_id").notNull(),
  sessionDate: timestamp("session_date").notNull(),
  durationMinutes: int("duration_minutes"), // Total session duration in minutes
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const exerciseLogs = mysqlTable("exercise_logs", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("session_id").notNull(),
  exerciseId: int("exercise_id").notNull(),
  setNumber: int("set_number").notNull(), // 1, 2, 3...
  reps: int("reps").notNull(), // Actual reps completed
  weight: int("weight").notNull(), // Weight in kg (stored as integer, e.g., 50 = 50kg)
  rir: int("rir"), // Actual RIR (optional)
  rpe: int("rpe"), // Rate of Perceived Exertion (1-10) for the exercise
  // CALISTENIA: Nuevos campos para lastre y tiempo
  addedWeight: decimal("added_weight", { precision: 5, scale: 2 }), // Lastre (+) o Asistencia (-) en kg
  duration: int("duration"), // Tiempo bajo tensión en segundos (para isométricos)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/**
 * Custom routines for individual users
 * Allows users to create personalized workout routines
 */
export const customWorkoutDays = mysqlTable("custom_workout_days", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  dayNumber: int("day_number").notNull(), // 1-5
  dayName: varchar("day_name", { length: 100 }).notNull(),
  focus: text("focus").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});


export const customExercises = mysqlTable("custom_exercises", {
  id: int("id").autoincrement().primaryKey(),
  customWorkoutDayId: int("custom_workout_day_id").notNull(),
  orderIndex: int("order_index").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  sets: int("sets").notNull(),
  reps: varchar("reps", { length: 50 }).notNull(),
  rir: varchar("rir", { length: 20 }).notNull(),
  notes: text("notes"),
  isSuperset: int("is_superset").default(0).notNull(),
  // CALISTENIA: Define si el ejercicio se mide en Reps, Tiempo o Distancia
  metricType: varchar("metric_type", { length: 20 }).default("reps"), // 'reps', 'time', 'distance'
  // FASE 3: Media References
  imageUrl: text("image_url"), // URL to exercise reference image
  videoUrl: text("video_url"), // URL to exercise reference video
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type WorkoutDay = typeof workoutDays.$inferSelect;
export type Exercise = typeof exercises.$inferSelect;
export type CustomWorkoutDay = typeof customWorkoutDays.$inferSelect;
export type CustomExercise = typeof customExercises.$inferSelect;
export type InsertCustomWorkoutDay = typeof customWorkoutDays.$inferInsert;
export type InsertCustomExercise = typeof customExercises.$inferInsert;
/**
 * Exercise Notes - Persists personal notes per exercise per session
 */
export const exerciseNotes = mysqlTable("exercise_notes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  sessionId: int("session_id").notNull(),
  exerciseId: int("exercise_id").notNull(),
  note: text("note").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ExerciseNote = typeof exerciseNotes.$inferSelect;
export type InsertExerciseNote = typeof exerciseNotes.$inferInsert;

export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type ExerciseLog = typeof exerciseLogs.$inferSelect;

/**
 * Meals table for tracking daily nutrition
 */
export const meals = mysqlTable("meals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  mealType: mysqlEnum("mealType", ["desayuno", "snack1", "almuerzo", "snack2", "pre_entrenamiento", "post_entrenamiento", "cena"]).notNull(),
  description: text("description").notNull(),
  protein: int("protein").notNull(), // in grams
  carbs: int("carbs").notNull(), // in grams
  fats: int("fats").notNull(), // in grams
  calories: int("calories").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Meal = typeof meals.$inferSelect;
export type InsertMeal = typeof meals.$inferInsert;
export type InsertExercise = typeof exercises.$inferInsert;
export type InsertWorkoutSession = typeof workoutSessions.$inferInsert;
export type InsertExerciseLog = typeof exerciseLogs.$inferInsert;

/**
 * Progress Logs Table
 * Stores body metrics (weight, measurements) and photo URLs for aesthetic tracking.
 */
export const progressLogs = mysqlTable("progress_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // Relación con users.id
  date: timestamp("created_at").defaultNow().notNull(),
  
  // Métricas Corporales
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull(), // Ej: 80.50
  
  // Medidas (Opcionales - Bodybuilding focus)
  chest: decimal("chest", { precision: 5, scale: 2 }),
  waist: decimal("waist", { precision: 5, scale: 2 }),
  arms: decimal("arms", { precision: 5, scale: 2 }),
  legs: decimal("legs", { precision: 5, scale: 2 }),
  
  // Fotos (Base64 - Guardamos la imagen completa codificada como texto)
  frontPhoto: longtext("front_photo"),
  backPhoto: longtext("back_photo"),
  sidePhoto: longtext("side_photo"),
  
  notes: text("notes"),
});

export type ProgressLog = typeof progressLogs.$inferSelect;
export type InsertProgressLog = typeof progressLogs.$inferInsert;


/**
 * Notification Preferences Table
 * Stores user preferences for different notification types
 */
export const notificationPreferences = mysqlTable("notification_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  
  // Notification Types
  workoutReminder: int("workout_reminder").default(1).notNull(), // 0 = off, 1 = on
  progressReminder: int("progress_reminder").default(1).notNull(),
  supplementReminder: int("supplement_reminder").default(1).notNull(),
  achievementNotification: int("achievement_notification").default(1).notNull(),
  
  // Preferred Time (in 24h format, e.g., "18:00")
  workoutReminderTime: varchar("workout_reminder_time", { length: 5 }).default("18:00"),
  progressReminderDay: mysqlEnum("progress_reminder_day", ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]).default("sunday"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;


/**
 * Supplements Inventory Table
 * Stores user's supplement inventory with stock tracking
 */
export const supplements = mysqlTable("supplements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  brand: varchar("brand", { length: 100 }),
  category: mysqlEnum("category", ["Pre-Workout", "Post-Workout", "General Health", "Sleep", "Stimulant"]).notNull(),
  
  // Stock tracking
  totalUnits: int("total_units").notNull(), // Total units when full (e.g., 100 scoops)
  currentUnits: int("current_units").notNull(), // Current remaining units
  unitType: varchar("unit_type", { length: 20 }).notNull(), // "scoops", "caps", "softgels"
  
  // Dosage configuration
  defaultDose: decimal("default_dose", { precision: 4, scale: 2 }).notNull(), // Default dose per use (e.g., 2.5 scoops)
  
  // Trigger type: when to show this supplement
  trigger: mysqlEnum("trigger", ["workout_end", "daily_dashboard"]).notNull(),
  
  // Alert threshold
  lowStockAlert: int("low_stock_alert").notNull(), // Alert when currentUnits <= this value
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

/**
 * Supplement Consumption Logs Table
 * Tracks when user consumed supplements and how much
 */
export const supplementLogs = mysqlTable("supplement_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  supplementId: int("supplement_id").notNull(),
  sessionId: int("session_id"), // Optional: linked to workout session if triggered by workout_end
  
  // Consumption details
  doseConsumed: decimal("dose_consumed", { precision: 4, scale: 2 }).notNull(), // Actual dose taken
  consumedAt: timestamp("consumed_at").defaultNow().notNull(),
  
  // Context
  triggerType: mysqlEnum("trigger_type", ["workout_end", "daily_dashboard", "manual"]).notNull(),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Supplement = typeof supplements.$inferSelect;
export type InsertSupplement = typeof supplements.$inferInsert;
export type SupplementLog = typeof supplementLogs.$inferSelect;
export type InsertSupplementLog = typeof supplementLogs.$inferInsert;


/**
 * Nutrition Plans Table
 * Stores user's nutrition plans (e.g., "Proyecto Superhéroe - Hipertrofia 2,500 kcal")
 */
export const nutritionPlans = mysqlTable("nutrition_plans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 200 }).notNull(), // "Proyecto Superhéroe (Hipertrofia - 2,500 kcal)"
  targetCalories: int("target_calories").notNull(), // 2500
  isActive: int("is_active").default(1).notNull(), // 0 or 1 (boolean)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

/**
 * Nutrition Meals Table
 * Stores individual meals within a nutrition plan
 */
export const nutritionMeals = mysqlTable("nutrition_meals", {
  id: int("id").autoincrement().primaryKey(),
  planId: int("plan_id").notNull(),
  time: varchar("time", { length: 10 }).notNull(), // "06:30", "13:00"
  mealType: mysqlEnum("meal_type", ["activation", "breakfast", "lunch", "pre_workout", "supplements", "dinner", "snack"]).notNull(),
  title: varchar("title", { length: 100 }).notNull(), // "Elixir de Activación", "Desayuno Anabólico"
  orderIndex: int("order_index").notNull(), // Order in the day
  swapOption: text("swap_option"), // Alternative option text
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/**
 * Nutrition Items Table
 * Stores individual food items within a meal
 */
export const nutritionItems = mysqlTable("nutrition_items", {
  id: int("id").autoincrement().primaryKey(),
  mealId: int("meal_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(), // "Huevos Enteros", "Pollo/Cerdo"
  amount: varchar("amount", { length: 50 }).notNull(), // "3 und", "170g - 180g"
  category: mysqlEnum("category", ["protein", "carb", "veggie", "fat", "supp", "liquid"]).default("protein"),
  detail: text("detail"), // "Peso Crudo", "Tomar con grasa"
  equivalents: text("equivalents"), // JSON string: ["Pescado Blanco", "Res Magra"]
  orderIndex: int("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type NutritionPlan = typeof nutritionPlans.$inferSelect;
export type InsertNutritionPlan = typeof nutritionPlans.$inferInsert;
export type NutritionMeal = typeof nutritionMeals.$inferSelect;
export type InsertNutritionMeal = typeof nutritionMeals.$inferInsert;
export type NutritionItem = typeof nutritionItems.$inferSelect;
export type InsertNutritionItem = typeof nutritionItems.$inferInsert;
