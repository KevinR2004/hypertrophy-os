import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "sample-user",
      email: "sample@example.com",
      name: "Sample User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Media URLs for exercises", () => {
  it("custom exercises should include imageUrl and videoUrl fields", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Get custom workout days first
    const days = await caller.workout.getCustomDays();
    
    expect(days).toBeDefined();
    expect(days.length).toBeGreaterThan(0);

    // Get exercises for the first day
    const firstDay = days[0];
    const exercises = await caller.workout.getCustomExercises({ customDayId: firstDay.id });

    expect(exercises).toBeDefined();
    expect(exercises.length).toBeGreaterThan(0);

    const firstExercise = exercises[0];
    // Verify the fields exist (even if null)
    expect(firstExercise).toHaveProperty("imageUrl");
    expect(firstExercise).toHaveProperty("videoUrl");
  });

  it("seeded exercises should have videoUrl populated with YouTube embed URLs", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const days = await caller.workout.getCustomDays();
    
    let exercisesWithVideo = 0;
    let totalExercises = 0;

    for (const day of days) {
      const exercises = await caller.workout.getCustomExercises({ customDayId: day.id });
      for (const exercise of exercises) {
        totalExercises++;
        if (exercise.videoUrl) {
          exercisesWithVideo++;
          // Verify it's a valid YouTube embed URL
          expect(exercise.videoUrl).toContain("youtube.com/embed/");
        }
      }
    }

    // After seeding, most exercises should have video URLs
    console.log(`Exercises with video: ${exercisesWithVideo}/${totalExercises}`);
    expect(exercisesWithVideo).toBeGreaterThan(0);
  });
});
