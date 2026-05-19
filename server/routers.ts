import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  workout: router({
    getDays: publicProcedure.query(async () => {
      const { getAllWorkoutDays } = await import("./db");
      return await getAllWorkoutDays();
    }),
    getExercises: publicProcedure
      .input(z.object({ dayId: z.number() }))
      .query(async ({ input }) => {
        const { getExercisesByDayId } = await import("./db");
        return await getExercisesByDayId(input.dayId);
      }),
    getCustomDays: protectedProcedure.query(async ({ ctx }) => {
      const { getUserCustomWorkoutDays } = await import("./db");
      return await getUserCustomWorkoutDays(ctx.user.id);
    }),
    getCustomExercises: protectedProcedure
      .input(z.object({ customDayId: z.number() }))
      .query(async ({ input }) => {
        const { getCustomExercisesByDayId } = await import("./db");
        return await getCustomExercisesByDayId(input.customDayId);
      }),
  }),

  progress: router({
    createSession: protectedProcedure
      .input(
        z.object({
          workoutDayId: z.number(),
          sessionDate: z.date(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { createWorkoutSession } = await import("./db");
        const sessionId = await createWorkoutSession({
          userId: ctx.user.id,
          workoutDayId: input.workoutDayId,
          sessionDate: input.sessionDate,
          notes: input.notes,
        });
        return { sessionId };
      }),

    logExercise: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          exerciseId: z.number(),
          setNumber: z.number(),
          reps: z.number(),
          weight: z.number(),
          rir: z.number().optional(),
          duration: z.number().optional(), // Para ejercicios de tiempo (calistenia)
        })
      )
      .mutation(async ({ input }) => {
        const { logExercise } = await import("./db");
        await logExercise(input);
        return { success: true };
      }),

    getSessions: protectedProcedure.query(async ({ ctx }) => {
      const { getUserSessionsWithDetails } = await import("./db");
      return await getUserSessionsWithDetails(ctx.user.id);
    }),

    getUniqueExercises: protectedProcedure.query(async ({ ctx }) => {
      const { getUniqueLoggedExercises } = await import("./db");
      return await getUniqueLoggedExercises(ctx.user.id);
    }),

    getSessionById: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        const { getSessionByIdWithDetails } = await import("./db");
        return await getSessionByIdWithDetails(input.sessionId);
      }),

    getSessionLogs: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        const { getSessionLogs } = await import("./db");
        return await getSessionLogs(input.sessionId);
      }),

    getExerciseProgress: protectedProcedure
      .input(z.object({ exerciseId: z.number() }))
      .query(async ({ ctx, input }) => {
        const { getExerciseProgressData } = await import("./db");
        return await getExerciseProgressData(ctx.user.id, input.exerciseId);
      }),

    getLastWeights: protectedProcedure.query(async ({ ctx }) => {
      const { getLastWeightsByUser } = await import("./db");
      return await getLastWeightsByUser(ctx.user.id);
    }),

    saveExerciseNotes: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        notes: z.array(z.object({
          exerciseId: z.number(),
          note: z.string(),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        const { saveExerciseNotes } = await import("./db");
        await saveExerciseNotes(ctx.user.id, input.sessionId, input.notes);
        return { success: true };
      }),

    getLastSessionNotes: protectedProcedure
      .input(z.object({ workoutDayId: z.number() }))
      .query(async ({ ctx, input }) => {
        const { getLastSessionNotes } = await import("./db");
        return await getLastSessionNotes(ctx.user.id, input.workoutDayId);
      }),

    updateDuration: protectedProcedure
      .input(z.object({ sessionId: z.number(), durationMinutes: z.number() }))
      .mutation(async ({ input }) => {
        const { updateSessionDuration } = await import("./db");
        await updateSessionDuration(input.sessionId, input.durationMinutes);
      }),

    getPreviousSession: protectedProcedure
      .input(z.object({ workoutDayId: z.number(), currentSessionDate: z.date() }))
      .query(async ({ ctx, input }) => {
        const { getPreviousSession } = await import("./db");
        return await getPreviousSession(ctx.user.id, input.workoutDayId, input.currentSessionDate);
      }),

    getSessionComparison: protectedProcedure
      .input(z.object({ currentSessionId: z.number(), previousSessionId: z.number() }))
      .query(async ({ input }) => {
        const { getSessionExerciseLogs } = await import("./db");
        const currentLogs = await getSessionExerciseLogs(input.currentSessionId);
        const previousLogs = await getSessionExerciseLogs(input.previousSessionId);
        return { currentLogs, previousLogs };
      }),
  }),
  meals: router({
    create: protectedProcedure
      .input(
        z.object({
          description: z.string(),
          mealType: z.enum(["desayuno", "snack1", "almuerzo", "snack2", "pre_entrenamiento", "post_entrenamiento", "cena"]),
          protein: z.number(),
          carbs: z.number(),
          fats: z.number(),
          calories: z.number(),
          date: z.date(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { createMeal } = await import("./db");
        return createMeal({
          userId: ctx.user.id,
          ...input,
        });
      }),
    getByDate: protectedProcedure
      .input(z.object({ date: z.date() }))
      .query(async ({ ctx, input }) => {
        const { getMealsByDate } = await import("./db");
        return getMealsByDate(ctx.user.id, input.date);
      }),
    delete: protectedProcedure
      .input(z.object({ mealId: z.number() }))
      .mutation(async ({ input }) => {
        const { deleteMeal } = await import("./db");
        await deleteMeal(input.mealId);
        return { success: true };
      }),
  }),

  progressLog: router({
    // 1. Ruta para guardar progreso (con selector de fecha)
    create: protectedProcedure
      .input(z.object({
        weight: z.number(),
        waist: z.number().optional(),
        chest: z.number().optional(),
        arms: z.number().optional(),
        legs: z.number().optional(),
        notes: z.string().optional(),
        frontPhoto: z.string().optional(),
        backPhoto: z.string().optional(),
        sidePhoto: z.string().optional(),
        date: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createProgressLog } = await import("./db");
        await createProgressLog({
          userId: ctx.user.id,
          weight: input.weight.toString(),
          waist: input.waist?.toString(),
          chest: input.chest?.toString(),
          arms: input.arms?.toString(),
          legs: input.legs?.toString(),
          notes: input.notes,
          frontPhoto: input.frontPhoto,
          backPhoto: input.backPhoto,
          sidePhoto: input.sidePhoto,
          date: input.date ?? new Date(),
        });
        return { success: true };
      }),

    // 2. Ruta para leer el historial (con paginacion)
    getHistory: protectedProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(20).default(5),
          cursor: z.number().nullish(),
        })
      )
      .query(async ({ ctx, input }) => {
        const { getUserProgressLogs } = await import("./db");
        const limit = input.limit;
        const offset = input.cursor ?? 0;

        const items = await getUserProgressLogs(ctx.user.id, limit, offset);

        let nextCursor: typeof offset | undefined = undefined;
        
        if (items.length === limit) {
          nextCursor = offset + limit;
        }

        return {
          items,
          nextCursor,
        };
      }),

    // 3. Ruta para borrar un registro
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { deleteProgressLog } = await import("./db");
        await deleteProgressLog(input.id, ctx.user.id);
        return { success: true };
      }),

    // 4. Ruta para obtener dos registros para comparación
    getForComparison: protectedProcedure
      .input(z.object({ referenceDate: z.date() }))
      .query(async ({ ctx, input }) => {
        const { getProgressLogsForComparison } = await import("./db");
        return await getProgressLogsForComparison(ctx.user.id, input.referenceDate);
      }),

    // 5. Ruta para obtener datos de análisis
    getAnalytics: protectedProcedure
      .query(async ({ ctx }) => {
        const { getAllProgressLogsForAnalytics, calculateProgressStats } = await import("./db");
        const logs = await getAllProgressLogsForAnalytics(ctx.user.id);
        const stats = await calculateProgressStats(ctx.user.id);
        return { logs, stats };
      }),
  }),

  // Notification Preferences Router
  notifications: router({
    // Get user notification preferences
    getPreferences: protectedProcedure
      .query(async ({ ctx }) => {
        const { getUserNotificationPreferences } = await import("./db");
        return await getUserNotificationPreferences(ctx.user.id);
      }),

    // Update notification preferences
    updatePreferences: protectedProcedure
      .input(z.object({
        workoutReminder: z.number().min(0).max(1).optional(),
        progressReminder: z.number().min(0).max(1).optional(),
        supplementReminder: z.number().min(0).max(1).optional(),
        achievementNotification: z.number().min(0).max(1).optional(),
        workoutReminderTime: z.string().optional(),
        progressReminderDay: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { upsertNotificationPreferences } = await import("./db");
        await upsertNotificationPreferences(ctx.user.id, input);
        return { success: true };
      }),

    // Check if should send workout reminder
    shouldSendWorkoutReminder: protectedProcedure
      .query(async ({ ctx }) => {
        const { shouldSendWorkoutReminder } = await import("./db");
        return await shouldSendWorkoutReminder(ctx.user.id);
      }),

    // Check if should send progress reminder
    shouldSendProgressReminder: protectedProcedure
      .query(async ({ ctx }) => {
        const { shouldSendProgressReminder } = await import("./db");
        return await shouldSendProgressReminder(ctx.user.id);
      }),
  }),

  // Supplements Router
  supplements: router({
    // Get all user supplements
    getAll: protectedProcedure
      .query(async ({ ctx }) => {
        const { getUserSupplements } = await import("./db");
        return await getUserSupplements(ctx.user.id);
      }),

    // Get supplements by trigger type (for modal or dashboard)
    getByTrigger: protectedProcedure
      .input(z.object({ trigger: z.enum(["workout_end", "daily_dashboard"]) }))
      .query(async ({ ctx, input }) => {
        const { getSupplementsByTrigger } = await import("./db");
        return await getSupplementsByTrigger(ctx.user.id, input.trigger);
      }),

    // Update supplement stock (manual adjustment)
    updateStock: protectedProcedure
      .input(z.object({
        supplementId: z.number(),
        newCurrentUnits: z.number().min(0),
      }))
      .mutation(async ({ input }) => {
        const { updateSupplementStock } = await import("./db");
        const updated = await updateSupplementStock(input.supplementId, input.newCurrentUnits);
        return { success: true, supplement: updated };
      }),

    // Log consumption (from modal checkout or manual)
    logConsumption: protectedProcedure
      .input(z.object({
        supplementId: z.number(),
        doseConsumed: z.number().min(0),
        triggerType: z.enum(["workout_end", "daily_dashboard", "manual"]),
        sessionId: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { logSupplementConsumption } = await import("./db");
        const result = await logSupplementConsumption(
          ctx.user.id,
          input.supplementId,
          input.doseConsumed,
          input.triggerType,
          input.sessionId,
          input.notes
        );
        return { success: true, result };
      }),

    // Batch log consumption (for modal checkout with multiple supplements)
    batchLogConsumption: protectedProcedure
      .input(z.object({
        items: z.array(z.object({
          supplementId: z.number(),
          doseConsumed: z.number().min(0),
        })),
        triggerType: z.enum(["workout_end", "daily_dashboard", "manual"]),
        sessionId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { logSupplementConsumption } = await import("./db");
        const results = [];
        for (const item of input.items) {
          if (item.doseConsumed > 0) {
            const result = await logSupplementConsumption(
              ctx.user.id,
              item.supplementId,
              item.doseConsumed,
              input.triggerType,
              input.sessionId
            );
            results.push(result);
          }
        }
        return { success: true, results };
      }),

    // Get consumption history
    getHistory: protectedProcedure
      .input(z.object({
        supplementId: z.number().optional(),
        limit: z.number().min(1).max(100).default(30),
      }))
      .query(async ({ ctx, input }) => {
        const { getSupplementHistory } = await import("./db");
        return await getSupplementHistory(ctx.user.id, input.supplementId, input.limit);
      }),

    // Get low stock alerts
    getLowStock: protectedProcedure
      .query(async ({ ctx }) => {
        const { getLowStockSupplements } = await import("./db");
        return await getLowStockSupplements(ctx.user.id);
      }),
  }),

  // Notion Integration Router
  notion: router({
    // Check Notion connection status
    checkConnection: protectedProcedure
      .query(async () => {
        const { checkNotionConnection } = await import("./_core/notion");
        return { connected: await checkNotionConnection() };
      }),

    // Sync a workout session to Notion
    syncSession: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        dayName: z.string(),
        focus: z.string(),
        fecha: z.date(),
        kcalReales: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { syncToNotion, mapFocusToMuscleGroups } = await import("./_core/notion");
        
        const result = await syncToNotion({
          nombre: input.dayName,
          gruposMusculares: mapFocusToMuscleGroups(input.focus),
          fecha: input.fecha,
          kcalReales: input.kcalReales,
          cumplido: true,
        });

        return result;
      }),

    // Manual sync for testing
    testSync: protectedProcedure
      .input(z.object({
        nombre: z.string(),
        gruposMusculares: z.array(z.string()),
        kcalReales: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { syncToNotion } = await import("./_core/notion");
        
        const result = await syncToNotion({
          nombre: input.nombre,
          gruposMusculares: input.gruposMusculares,
          fecha: new Date(),
          kcalReales: input.kcalReales,
          cumplido: true,
        });

        return result;
      }),
  }),

  // ==================== NUTRITION ROUTER ====================
  nutrition: router({
    getPlan: protectedProcedure.query(async ({ ctx }) => {
      const { getUserNutritionPlan } = await import("./db");
      return await getUserNutritionPlan(ctx.user.id);
    }),

    getMeal: protectedProcedure
      .input(z.object({ mealId: z.number() }))
      .query(async ({ input }) => {
        const { getNutritionMealById } = await import("./db");
        return await getNutritionMealById(input.mealId);
      }),

    getAllPlans: protectedProcedure.query(async ({ ctx }) => {
      const { getAllUserNutritionPlans } = await import("./db");
      return await getAllUserNutritionPlans(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
