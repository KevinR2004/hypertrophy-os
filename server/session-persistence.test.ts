import { describe, it, expect, beforeAll } from "vitest";

// Test that the session logs endpoint works correctly for data persistence
describe("Session Persistence - getSessionLogs", () => {
  let db: any;

  beforeAll(async () => {
    const { getDb } = await import("./db");
    db = await getDb();
  });

  it("should return exercise logs for a given session", async () => {
    const { getSessionLogs } = await import("./db");
    // Use sessionId 0 which shouldn't exist - should return empty array
    const logs = await getSessionLogs(0);
    expect(Array.isArray(logs)).toBe(true);
    expect(logs.length).toBe(0);
  });

  it("should create a session and log exercises that persist", async () => {
    const { createWorkoutSession, logExercise, getSessionLogs } = await import("./db");

    // Create a test session
    const sessionId = await createWorkoutSession({
      userId: 999,
      workoutDayId: 1,
      sessionDate: new Date(),
      notes: "Test session for persistence",
    });

    expect(sessionId).toBeGreaterThan(0);

    // Log an exercise with reps
    await logExercise({
      sessionId,
      exerciseId: 1,
      setNumber: 1,
      reps: 10,
      weight: 50,
    });

    // Log an exercise with duration (isometric)
    await logExercise({
      sessionId,
      exerciseId: 2,
      setNumber: 1,
      reps: 1,
      weight: 0,
      duration: 30,
    });

    // Verify logs persist
    const logs = await getSessionLogs(sessionId);
    expect(logs.length).toBe(2);

    // Verify reps exercise
    const repsLog = logs.find((l: any) => l.exerciseId === 1);
    expect(repsLog).toBeDefined();
    expect(repsLog!.reps).toBe(10);
    expect(repsLog!.weight).toBe(50);
    expect(repsLog!.setNumber).toBe(1);

    // Verify isometric exercise with duration
    const durationLog = logs.find((l: any) => l.exerciseId === 2);
    expect(durationLog).toBeDefined();
    expect(durationLog!.duration).toBe(30);
    expect(durationLog!.reps).toBe(1);

    // Clean up test data
    const { exerciseLogs, workoutSessions } = await import("../drizzle/schema");
    const { eq } = await import("drizzle-orm");
    await db.delete(exerciseLogs).where(eq(exerciseLogs.sessionId, sessionId));
    await db.delete(workoutSessions).where(eq(workoutSessions.id, sessionId));
  });

  it("should return logs ordered by exerciseId and setNumber", async () => {
    const { createWorkoutSession, logExercise, getSessionExerciseLogs } = await import("./db");

    const sessionId = await createWorkoutSession({
      userId: 999,
      workoutDayId: 1,
      sessionDate: new Date(),
      notes: "Test ordering",
    });

    // Log in reverse order
    await logExercise({ sessionId, exerciseId: 2, setNumber: 2, reps: 8, weight: 40 });
    await logExercise({ sessionId, exerciseId: 1, setNumber: 1, reps: 10, weight: 50 });
    await logExercise({ sessionId, exerciseId: 2, setNumber: 1, reps: 10, weight: 45 });
    await logExercise({ sessionId, exerciseId: 1, setNumber: 2, reps: 8, weight: 55 });

    const logs = await getSessionExerciseLogs(sessionId);
    expect(logs.length).toBe(4);

    // Should be ordered by exerciseId, then setNumber
    expect(logs[0].exerciseId).toBe(1);
    expect(logs[0].setNumber).toBe(1);
    expect(logs[1].exerciseId).toBe(1);
    expect(logs[1].setNumber).toBe(2);
    expect(logs[2].exerciseId).toBe(2);
    expect(logs[2].setNumber).toBe(1);
    expect(logs[3].exerciseId).toBe(2);
    expect(logs[3].setNumber).toBe(2);

    // Clean up
    const { exerciseLogs, workoutSessions } = await import("../drizzle/schema");
    const { eq } = await import("drizzle-orm");
    await db.delete(exerciseLogs).where(eq(exerciseLogs.sessionId, sessionId));
    await db.delete(workoutSessions).where(eq(workoutSessions.id, sessionId));
  });
});
