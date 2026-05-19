import { describe, it, expect } from "vitest";
import { getDb } from "./db";
import { workoutDays, exercises, exerciseNotes } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Feature: Rutina 1 Hora (Standard Days)", () => {
  it("should have 7 standard workout days in the database", async () => {
    const db = await getDb();
    if (!db) return; // Skip if no DB connection
    const days = await db.select().from(workoutDays);
    expect(days.length).toBe(7);
  });

  it("should have correct day names for 1-hora routine", async () => {
    const db = await getDb();
    if (!db) return;
    const days = await db.select().from(workoutDays).orderBy(workoutDays.dayNumber);
    expect(days[0].dayName).toBe("Empuje A (Planche)");
    expect(days[1].dayName).toBe("Jalón A (Front Lever)");
    expect(days[2].dayName).toBe("Piernas A (Cuádriceps) + Core");
    expect(days[3].dayName).toBe("Empuje B (Hombro/V-Taper)");
    expect(days[4].dayName).toBe("Jalón B (Grosor de Espalda)");
    expect(days[5].dayName).toBe("Piernas B (Femoral/Glúteo) + Core");
    expect(days[6].dayName).toBe("Recuperación Activa / Movilidad");
  });

  it("should have exercises for each day", async () => {
    const db = await getDb();
    if (!db) return;
    const days = await db.select().from(workoutDays);
    for (const day of days) {
      const dayExercises = await db
        .select()
        .from(exercises)
        .where(eq(exercises.workoutDayId, day.id));
      expect(dayExercises.length).toBeGreaterThan(0);
    }
  });

  it("should have a total of 44 exercises across all days", async () => {
    const db = await getDb();
    if (!db) return;
    const allExercises = await db.select().from(exercises);
    expect(allExercises.length).toBe(44);
  });

  it("should have skill exercises with metricType 'time'", async () => {
    const db = await getDb();
    if (!db) return;
    const timeExercises = await db
      .select()
      .from(exercises)
      .where(eq(exercises.metricType, "time"));
    expect(timeExercises.length).toBeGreaterThan(0);
    // Planche and Front Lever holds should be time-based
    const skillNames = timeExercises.map(e => e.name);
    expect(skillNames.some(n => n.includes("Planche"))).toBe(true);
    expect(skillNames.some(n => n.includes("Front Lever"))).toBe(true);
  });
});

describe("Feature: Exercise Notes Table", () => {
  it("should have exerciseNotes table accessible", async () => {
    const db = await getDb();
    if (!db) return;
    const notes = await db.select().from(exerciseNotes);
    expect(Array.isArray(notes)).toBe(true);
  });
});
