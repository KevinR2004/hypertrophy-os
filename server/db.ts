import { eq, desc, and, gte, lte, lt, asc, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, workoutDays, exercises, workoutSessions, exerciseLogs, InsertWorkoutSession, InsertExerciseLog, meals, InsertMeal, Meal, progressLogs, InsertProgressLog, customWorkoutDays, customExercises, notificationPreferences, InsertNotificationPreference, supplements, supplementLogs, InsertSupplement, InsertSupplementLog, nutritionPlans, nutritionMeals, nutritionItems, exerciseNotes, InsertExerciseNote } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Workout Plan Queries
export async function getAllWorkoutDays() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(workoutDays).orderBy(workoutDays.dayNumber);
}

export async function getExercisesByDayId(dayId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(exercises).where(eq(exercises.workoutDayId, dayId)).orderBy(exercises.orderIndex);
}

// Progress Tracking Queries
export async function createWorkoutSession(session: InsertWorkoutSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(workoutSessions).values(session);
  return Number(result[0].insertId);
}

export async function logExercise(log: InsertExerciseLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(exerciseLogs).values(log);
}

export async function getUserSessions(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(workoutSessions)
    .where(eq(workoutSessions.userId, userId))
    .orderBy(desc(workoutSessions.sessionDate))
    .limit(limit);
}

export async function getSessionLogs(sessionId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(exerciseLogs).where(eq(exerciseLogs.sessionId, sessionId));
}

export async function getExerciseProgressData(userId: number, exerciseId: number) {
  const db = await getDb();
  if (!db) return [];
  
  // Get all sessions for this user with logs for the specific exercise
  const result = await db
    .select({
      sessionDate: workoutSessions.sessionDate,
      weight: exerciseLogs.weight,
      reps: exerciseLogs.reps,
      setNumber: exerciseLogs.setNumber,
    })
    .from(exerciseLogs)
    .innerJoin(workoutSessions, eq(exerciseLogs.sessionId, workoutSessions.id))
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(exerciseLogs.exerciseId, exerciseId)
      )
    )
    .orderBy(workoutSessions.sessionDate);

  // Group by session date and calculate max weight and total volume
  const groupedData: Record<string, { date: Date; maxWeight: number; totalVolume: number; sets: number }> = {};
  
  result.forEach((row) => {
    const dateKey = row.sessionDate.toISOString().split('T')[0];
    if (!groupedData[dateKey]) {
      groupedData[dateKey] = {
        date: row.sessionDate,
        maxWeight: row.weight,
        totalVolume: 0,
        sets: 0,
      };
    }
    
    // Update max weight if this set has higher weight
    if (row.weight > groupedData[dateKey].maxWeight) {
      groupedData[dateKey].maxWeight = row.weight;
    }
    
    // Add to total volume (weight × reps)
    groupedData[dateKey].totalVolume += row.weight * row.reps;
    groupedData[dateKey].sets += 1;
  });

  // Convert to array and sort by date
  return Object.values(groupedData).sort((a, b) => a.date.getTime() - b.date.getTime());
}

// Meal tracking functions
export async function createMeal(meal: InsertMeal): Promise<Meal> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(meals).values(meal);
  const insertedId = Number(result[0].insertId);

  const inserted = await db.select().from(meals).where(eq(meals.id, insertedId)).limit(1);
  if (!inserted[0]) {
    throw new Error("Failed to retrieve inserted meal");
  }
  return inserted[0];
}

export async function getMealsByDate(userId: number, date: Date): Promise<Meal[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return db
    .select()
    .from(meals)
    .where(and(eq(meals.userId, userId), gte(meals.date, startOfDay), lte(meals.date, endOfDay)))
    .orderBy(desc(meals.createdAt));
}

export async function deleteMeal(mealId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.delete(meals).where(eq(meals.id, mealId));
}

// Get last weight used for each exercise by user
export async function getLastWeightsByUser(userId: number) {
  const db = await getDb();
  if (!db) return {};

  // Get the most recent log for each exercise for this user
  const result = await db
    .select({
      exerciseId: exerciseLogs.exerciseId,
      weight: exerciseLogs.weight,
      reps: exerciseLogs.reps,
      sessionDate: workoutSessions.sessionDate,
    })
    .from(exerciseLogs)
    .innerJoin(workoutSessions, eq(exerciseLogs.sessionId, workoutSessions.id))
    .where(eq(workoutSessions.userId, userId))
    .orderBy(desc(workoutSessions.sessionDate), desc(exerciseLogs.setNumber));

  // Group by exercise and get the most recent entry
  const lastWeights: Record<number, { weight: number; reps: number; date: Date }> = {};
  
  result.forEach((row) => {
    if (!lastWeights[row.exerciseId]) {
      lastWeights[row.exerciseId] = {
        weight: row.weight,
        reps: row.reps,
        date: row.sessionDate,
      };
    }
  });

  return lastWeights;
}

// Update session duration
export async function updateSessionDuration(sessionId: number, durationMinutes: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(workoutSessions).set({ durationMinutes }).where(eq(workoutSessions.id, sessionId));
}

// Get previous session for comparison
export async function getPreviousSession(userId: number, workoutDayId: number, currentSessionDate: Date) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.workoutDayId, workoutDayId),
        lt(workoutSessions.sessionDate, currentSessionDate)
      )
    )
    .orderBy(desc(workoutSessions.sessionDate))
    .limit(1);

  return result[0] || null;
}

// Get exercise logs for a session
export async function getSessionExerciseLogs(sessionId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(exerciseLogs)
    .where(eq(exerciseLogs.sessionId, sessionId))
    .orderBy(exerciseLogs.exerciseId, exerciseLogs.setNumber);
}



// --- PROGRESS LOGS FUNCTIONS ---

// Función para guardar un nuevo registro de progreso
export const createProgressLog = async (log: InsertProgressLog) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(progressLogs).values(log);
};

// Función para obtener el historial de progreso del usuario
export const getUserProgressLogs = async (userId: number, limit: number = 5, offset: number = 0) => {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(progressLogs)
    .where(eq(progressLogs.userId, userId))
    .orderBy(desc(progressLogs.date))
    .limit(limit)
    .offset(offset);
};

// Función para borrar un registro de progreso
// Validación de seguridad: Solo el propietario puede borrar su registro
export const deleteProgressLog = async (logId: number, userId: number) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(progressLogs)
    .where(and(eq(progressLogs.id, logId), eq(progressLogs.userId, userId)));
};

// --- FEATURE 1: COMPARACIÓN ---
// Obtener dos registros de progreso para comparación
export const getProgressLogsForComparison = async (userId: number, referenceDate: Date) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const allLogs = await db
    .select()
    .from(progressLogs)
    .where(eq(progressLogs.userId, userId))
    .orderBy(desc(progressLogs.date));

  if (allLogs.length === 0) return { current: null, previous: null };

  // Encontrar el registro más cercano a la fecha de referencia
  let currentLog = allLogs[0];
  let currentDiff = Math.abs(new Date(allLogs[0].date).getTime() - referenceDate.getTime());

  for (const log of allLogs) {
    const diff = Math.abs(new Date(log.date).getTime() - referenceDate.getTime());
    if (diff < currentDiff) {
      currentDiff = diff;
      currentLog = log;
    }
  }

  // El registro anterior es el siguiente en la lista (porque están ordenados desc)
  const currentIndex = allLogs.findIndex((log) => log.id === currentLog.id);
  const previousLog = currentIndex < allLogs.length - 1 ? allLogs[currentIndex + 1] : null;

  return { current: currentLog, previous: previousLog };
};

// --- FEATURE 2: ANALYTICS ---
// Obtener todos los registros de progreso para análisis (orden ascendente)
export const getAllProgressLogsForAnalytics = async (userId: number) => {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const logs = await db
    .select()
    .from(progressLogs)
    .where(eq(progressLogs.userId, userId))
    .orderBy(asc(progressLogs.date)); // Importante: Orden cronológico

  return logs.map((log) => ({
    date: new Date(log.date),
    weight: parseFloat(log.weight),
    waist: log.waist ? parseFloat(log.waist) : null,
    chest: log.chest ? parseFloat(log.chest) : null,
    arms: log.arms ? parseFloat(log.arms) : null,
    legs: log.legs ? parseFloat(log.legs) : null,
  }));
};

// Calcular estadísticas de progreso
export const calculateProgressStats = async (userId: number) => {
  const logs = await getAllProgressLogsForAnalytics(userId);

  if (logs.length === 0) {
    return {
      totalRecords: 0,
      weightChange: 0,
      averageWeight: 0,
      minWeight: 0,
      maxWeight: 0,
    };
  }

  const weights = logs.map((l) => l.weight);
  const firstWeight = weights[0];
  const lastWeight = weights[weights.length - 1];

  return {
    totalRecords: logs.length,
    weightChange: lastWeight - firstWeight,
    averageWeight: weights.reduce((a, b) => a + b, 0) / weights.length,
    minWeight: Math.min(...weights),
    maxWeight: Math.max(...weights),
  };
};


// --- CUSTOM ROUTINES FUNCTIONS ---

// Get custom workout days for a user with their exercises
export async function getUserCustomWorkoutDays(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const days = await db
    .select()
    .from(customWorkoutDays)
    .where(eq(customWorkoutDays.userId, userId))
    .orderBy(customWorkoutDays.dayNumber);
  
  // Fetch exercises for each day
  const daysWithExercises = await Promise.all(
    days.map(async (day) => {
      const dayExercises = await db
        .select()
        .from(customExercises)
        .where(eq(customExercises.customWorkoutDayId, day.id))
        .orderBy(customExercises.orderIndex);
      return {
        ...day,
        exercises: dayExercises,
      };
    })
  );
  
  return daysWithExercises;
}

// Get custom exercises for a custom workout day
export async function getCustomExercisesByDayId(customDayId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(customExercises)
    .where(eq(customExercises.customWorkoutDayId, customDayId))
    .orderBy(customExercises.orderIndex);
}


// --- NOTIFICATION PREFERENCES FUNCTIONS ---

// Get user notification preferences
export async function getUserNotificationPreferences(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId))
    .limit(1);
  
  return result[0] || null;
}

// Create or update notification preferences
export async function upsertNotificationPreferences(
  userId: number,
  prefs: Partial<InsertNotificationPreference>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getUserNotificationPreferences(userId);
  
  if (existing) {
    await db
      .update(notificationPreferences)
      .set(prefs)
      .where(eq(notificationPreferences.userId, userId));
  } else {
    await db.insert(notificationPreferences).values({
      userId,
      ...prefs,
    });
  }
}

// Check if user should receive workout reminder
export async function shouldSendWorkoutReminder(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  // Check if user has preferences and workout reminder enabled
  const prefs = await getUserNotificationPreferences(userId);
  if (!prefs || !prefs.workoutReminder) return false;
  
  // Check if user has already worked out today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todaySessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        gte(workoutSessions.sessionDate, today)
      )
    )
    .limit(1);
  
  return todaySessions.length === 0;
}

// Check if user should receive progress reminder
export async function shouldSendProgressReminder(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const prefs = await getUserNotificationPreferences(userId);
  if (!prefs || !prefs.progressReminder) return false;
  
  // Check if user has logged progress in the last 7 days
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  const recentLogs = await db
    .select()
    .from(progressLogs)
    .where(
      and(
        eq(progressLogs.userId, userId),
        gte(progressLogs.date, weekAgo)
      )
    )
    .limit(1);
  
  return recentLogs.length === 0;
}


// --- FIX: Get unique exercises that user has logged ---
export async function getUniqueLoggedExercises(userId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get all exercise IDs that this user has logged
  const loggedExerciseIds = await db
    .selectDistinct({ exerciseId: exerciseLogs.exerciseId })
    .from(exerciseLogs)
    .innerJoin(workoutSessions, eq(exerciseLogs.sessionId, workoutSessions.id))
    .where(eq(workoutSessions.userId, userId));

  if (loggedExerciseIds.length === 0) return [];

  // Get exercise details from both standard and custom exercises
  const exerciseIds = loggedExerciseIds.map(e => e.exerciseId);
  
  // Get from standard exercises
  const standardExs = await db
    .select({ id: exercises.id, name: exercises.name })
    .from(exercises)
    .where(inArray(exercises.id, exerciseIds));

  // Get from custom exercises
  const customExs = await db
    .select({ id: customExercises.id, name: customExercises.name })
    .from(customExercises)
    .where(inArray(customExercises.id, exerciseIds));

  // Combine and dedupe by name
  const allExercises = [...standardExs, ...customExs];
  const uniqueByName = new Map<string, { id: number; name: string }>();
  allExercises.forEach(ex => {
    if (!uniqueByName.has(ex.name)) {
      uniqueByName.set(ex.name, ex);
    }
  });

  return Array.from(uniqueByName.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// --- FIX: Get user sessions with workout day details ---
export async function getUserSessionsWithDetails(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  const sessions = await db
    .select()
    .from(workoutSessions)
    .where(eq(workoutSessions.userId, userId))
    .orderBy(desc(workoutSessions.sessionDate))
    .limit(limit);

  // Enrich with workout day details
  const enrichedSessions = await Promise.all(
    sessions.map(async (session) => {
      // Try to find in standard workout days first
      const standardDay = await db
        .select()
        .from(workoutDays)
        .where(eq(workoutDays.id, session.workoutDayId))
        .limit(1);

      if (standardDay.length > 0) {
        return {
          ...session,
          workoutDay: standardDay[0],
          isCustom: false,
        };
      }

      // Try custom workout days
      const customDay = await db
        .select()
        .from(customWorkoutDays)
        .where(eq(customWorkoutDays.id, session.workoutDayId))
        .limit(1);

      if (customDay.length > 0) {
        return {
          ...session,
          workoutDay: customDay[0],
          isCustom: true,
        };
      }

      // Fallback if no day found
      return {
        ...session,
        workoutDay: null,
        isCustom: false,
      };
    })
  );

  return enrichedSessions;
}


// --- FIX: Get session by ID with full details (workout day + exercise logs) ---
export async function getSessionByIdWithDetails(sessionId: number) {
  const db = await getDb();
  if (!db) return null;

  // Get the session
  const sessionResult = await db
    .select()
    .from(workoutSessions)
    .where(eq(workoutSessions.id, sessionId))
    .limit(1);

  if (sessionResult.length === 0) return null;
  const session = sessionResult[0];

  // Get workout day details (try standard first, then custom)
  let workoutDay = null;
  let isCustom = false;

  const standardDay = await db
    .select()
    .from(workoutDays)
    .where(eq(workoutDays.id, session.workoutDayId))
    .limit(1);

  if (standardDay.length > 0) {
    workoutDay = standardDay[0];
  } else {
    const customDay = await db
      .select()
      .from(customWorkoutDays)
      .where(eq(customWorkoutDays.id, session.workoutDayId))
      .limit(1);
    if (customDay.length > 0) {
      workoutDay = customDay[0];
      isCustom = true;
    }
  }

  // Get all exercise logs for this session
  const logs = await db
    .select()
    .from(exerciseLogs)
    .where(eq(exerciseLogs.sessionId, sessionId))
    .orderBy(exerciseLogs.exerciseId, exerciseLogs.setNumber);

  // Group logs by exercise and get exercise details
  const exerciseIds = Array.from(new Set(logs.map(log => log.exerciseId)));
  
  const exercisesWithLogs = await Promise.all(
    exerciseIds.map(async (exerciseId) => {
      // Try to find exercise in standard exercises first
      let exercise = null;
      
      const standardEx = await db
        .select()
        .from(exercises)
        .where(eq(exercises.id, exerciseId))
        .limit(1);

      if (standardEx.length > 0) {
        exercise = standardEx[0];
      } else {
        // Try custom exercises
        const customEx = await db
          .select()
          .from(customExercises)
          .where(eq(customExercises.id, exerciseId))
          .limit(1);
        if (customEx.length > 0) {
          exercise = customEx[0];
        }
      }

      // Get all logs for this exercise
      const exerciseLogs = logs.filter(log => log.exerciseId === exerciseId);

      return {
        id: exerciseId,
        name: exercise?.name || `Ejercicio ${exerciseId}`,
        sets: exercise?.sets || exerciseLogs.length,
        reps: exercise?.reps || "N/A",
        rir: exercise?.rir || "N/A",
        notes: exercise?.notes || null,
        logs: exerciseLogs.map(log => ({
          setNumber: log.setNumber,
          performedReps: log.reps,
          performedWeight: log.weight,
          rpe: log.rpe,
        })),
      };
    })
  );

  return {
    id: session.id,
    sessionDate: session.sessionDate,
    durationMinutes: session.durationMinutes,
    notes: session.notes,
    workoutDay: workoutDay ? {
      id: workoutDay.id,
      dayNumber: workoutDay.dayNumber,
      dayName: workoutDay.dayName,
      focus: workoutDay.focus,
    } : null,
    isCustom,
    exercises: exercisesWithLogs,
  };
}


// ==================== SUPPLEMENTS FUNCTIONS ====================

// Get all supplements for a user
export async function getUserSupplements(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(supplements)
    .where(eq(supplements.userId, userId))
    .orderBy(supplements.category, supplements.name);

  return result;
}

// Get supplements by trigger type (for modal or dashboard)
export async function getSupplementsByTrigger(userId: number, trigger: "workout_end" | "daily_dashboard") {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(supplements)
    .where(and(
      eq(supplements.userId, userId),
      eq(supplements.trigger, trigger)
    ))
    .orderBy(supplements.name);

  return result;
}

// Update supplement stock (after consumption or manual adjustment)
export async function updateSupplementStock(supplementId: number, newCurrentUnits: number) {
  const db = await getDb();
  if (!db) return null;

  await db
    .update(supplements)
    .set({ currentUnits: newCurrentUnits })
    .where(eq(supplements.id, supplementId));

  // Return updated supplement
  const updated = await db
    .select()
    .from(supplements)
    .where(eq(supplements.id, supplementId))
    .limit(1);

  return updated[0] || null;
}

// Log supplement consumption and update stock
export async function logSupplementConsumption(
  userId: number,
  supplementId: number,
  doseConsumed: number,
  triggerType: "workout_end" | "daily_dashboard" | "manual",
  sessionId?: number,
  notes?: string
) {
  const db = await getDb();
  if (!db) return null;

  // Get current supplement
  const suppResult = await db
    .select()
    .from(supplements)
    .where(eq(supplements.id, supplementId))
    .limit(1);

  if (suppResult.length === 0) return null;
  const supp = suppResult[0];

  // Calculate new stock
  const newCurrentUnits = Math.max(0, supp.currentUnits - doseConsumed);

  // Update stock
  await db
    .update(supplements)
    .set({ currentUnits: newCurrentUnits })
    .where(eq(supplements.id, supplementId));

  // Log consumption
  await db.insert(supplementLogs).values({
    userId,
    supplementId,
    sessionId: sessionId || null,
    doseConsumed: doseConsumed.toFixed(2),
    triggerType,
    notes: notes || null,
  });

  return {
    supplementId,
    previousStock: supp.currentUnits,
    newStock: newCurrentUnits,
    doseConsumed,
  };
}

// Get supplement consumption history
export async function getSupplementHistory(userId: number, supplementId?: number, limit: number = 30) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(supplementLogs.userId, userId)];
  if (supplementId) {
    conditions.push(eq(supplementLogs.supplementId, supplementId));
  }

  const logs = await db
    .select()
    .from(supplementLogs)
    .where(and(...conditions))
    .orderBy(desc(supplementLogs.consumedAt))
    .limit(limit);

  // Enrich with supplement names
  const enrichedLogs = await Promise.all(
    logs.map(async (log) => {
      const suppResult = await db
        .select({ name: supplements.name, unitType: supplements.unitType })
        .from(supplements)
        .where(eq(supplements.id, log.supplementId))
        .limit(1);

      return {
        ...log,
        supplementName: suppResult[0]?.name || "Unknown",
        unitType: suppResult[0]?.unitType || "units",
      };
    })
  );

  return enrichedLogs;
}

// Get low stock alerts
export async function getLowStockSupplements(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const allSupps = await db
    .select()
    .from(supplements)
    .where(eq(supplements.userId, userId));

  // Filter supplements where currentUnits <= lowStockAlert
  return allSupps.filter(supp => supp.currentUnits <= supp.lowStockAlert);
}


// ==================== NUTRITION FUNCTIONS ====================

/**
 * Get user's active nutrition plan with all meals and items
 */
export async function getUserNutritionPlan(userId: number) {
  const db = await getDb();
  if (!db) return null;

  // Get active plan
  const plans = await db
    .select()
    .from(nutritionPlans)
    .where(and(
      eq(nutritionPlans.userId, userId),
      eq(nutritionPlans.isActive, 1)
    ))
    .limit(1);

  if (plans.length === 0) return null;

  const plan = plans[0];

  // Get all meals for this plan
  const mealsData = await db
    .select()
    .from(nutritionMeals)
    .where(eq(nutritionMeals.planId, plan.id))
    .orderBy(asc(nutritionMeals.orderIndex));

  // Get all items for each meal
  const mealsWithItems = await Promise.all(
    mealsData.map(async (meal) => {
      const items = await db
        .select()
        .from(nutritionItems)
        .where(eq(nutritionItems.mealId, meal.id))
        .orderBy(asc(nutritionItems.orderIndex));

      return {
        ...meal,
        items: items.map(item => ({
          ...item,
          equivalents: item.equivalents ? JSON.parse(item.equivalents) : null
        }))
      };
    })
  );

  return {
    ...plan,
    meals: mealsWithItems
  };
}

/**
 * Get a specific meal by ID with all its items
 */
export async function getNutritionMealById(mealId: number) {
  const db = await getDb();
  if (!db) return null;

  const meals = await db
    .select()
    .from(nutritionMeals)
    .where(eq(nutritionMeals.id, mealId))
    .limit(1);

  if (meals.length === 0) return null;

  const meal = meals[0];

  const items = await db
    .select()
    .from(nutritionItems)
    .where(eq(nutritionItems.mealId, mealId))
    .orderBy(asc(nutritionItems.orderIndex));

  return {
    ...meal,
    items: items.map(item => ({
      ...item,
      equivalents: item.equivalents ? JSON.parse(item.equivalents) : null
    }))
  };
}

/**
 * Get all nutrition plans for a user (including inactive)
 */
export async function getAllUserNutritionPlans(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(nutritionPlans)
    .where(eq(nutritionPlans.userId, userId))
    .orderBy(desc(nutritionPlans.createdAt));
}

// ==================== EXERCISE NOTES ====================

export async function saveExerciseNotes(
  userId: number,
  sessionId: number,
  notes: { exerciseId: number; note: string }[]
) {
  const db = await getDb();
  if (!db) return;

  for (const { exerciseId, note } of notes) {
    if (!note.trim()) continue;
    // Upsert: delete existing note for this session+exercise, then insert
    await db.delete(exerciseNotes).where(
      and(
        eq(exerciseNotes.sessionId, sessionId),
        eq(exerciseNotes.exerciseId, exerciseId)
      )
    );
    await db.insert(exerciseNotes).values({
      userId,
      sessionId,
      exerciseId,
      note: note.trim(),
    });
  }
}

export async function getLastSessionNotes(userId: number, workoutDayId: number) {
  const db = await getDb();
  if (!db) return [];

  // Find the most recent session for this workout day
  const lastSession = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.workoutDayId, workoutDayId)
      )
    )
    .orderBy(desc(workoutSessions.sessionDate))
    .limit(1);

  if (!lastSession.length) return [];

  // Get notes from that session
  const notes = await db
    .select()
    .from(exerciseNotes)
    .where(eq(exerciseNotes.sessionId, lastSession[0].id));

  return notes.map((n) => ({
    exerciseId: n.exerciseId,
    note: n.note,
    sessionDate: lastSession[0].sessionDate,
  }));
}
