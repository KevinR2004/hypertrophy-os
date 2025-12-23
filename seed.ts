import { drizzle } from "drizzle-orm/mysql2";
import type { MySql2Database } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./drizzle/schema";
import dotenv from "dotenv";

dotenv.config();

const main = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("❌ DATABASE_URL no está definida en .env");
  }

  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const db = drizzle(connection, { schema, mode: "default" });

  console.log("🌱 Iniciando la siembra de rutinas...");

  // 1. Limpiar datos antiguos
  console.log("🧹 Limpiando base de datos...");
  await db.delete(schema.exercises);
  await db.delete(schema.workoutDays);

  // 2. Definir las 3 Rutinas Base (MVP)
  const routines = [
    // --- RUTINA 1: PUSH / PULL / LEGS (3 Días) ---
    {
      name: "PPL Clásico (3 Días)",
      days: [
        {
          dayName: "Push (Empuje)",
          focus: "Pecho, Hombro, Tríceps",
          exercises: [
            { name: "Press Banca con Barra", sets: 3, reps: "6-8", orderIndex: 1 },
            { name: "Press Militar Mancuernas", sets: 3, reps: "8-10", orderIndex: 2 },
            { name: "Fondos en Paralelas", sets: 3, reps: "10-12", orderIndex: 3 },
            { name: "Extensiones de Tríceps", sets: 3, reps: "12-15", orderIndex: 4 },
          ],
        },
        {
          dayName: "Pull (Tracción)",
          focus: "Espalda, Bíceps, Deltoides Posterior",
          exercises: [
            { name: "Dominadas / Jalón al Pecho", sets: 3, reps: "8-10", orderIndex: 1 },
            { name: "Remo con Barra", sets: 3, reps: "8-10", orderIndex: 2 },
            { name: "Face Pulls", sets: 3, reps: "15-20", orderIndex: 3 },
            { name: "Curl con Barra", sets: 3, reps: "10-12", orderIndex: 4 },
          ],
        },
        {
          dayName: "Legs (Pierna)",
          focus: "Cuádriceps, Femoral, Gemelo",
          exercises: [
            { name: "Sentadilla Libre", sets: 3, reps: "6-8", orderIndex: 1 },
            { name: "Peso Muerto Rumano", sets: 3, reps: "8-10", orderIndex: 2 },
            { name: "Prensa de Piernas", sets: 3, reps: "10-12", orderIndex: 3 },
            { name: "Elevación de Gemelos", sets: 4, reps: "15-20", orderIndex: 4 },
          ],
        },
      ],
    },

    // --- RUTINA 2: UPPER / LOWER (4 Días) ---
    {
      name: "Upper / Lower (4 Días)",
      days: [
        {
          dayName: "Upper A (Fuerza)",
          focus: "Torso Pesado",
          exercises: [
            { name: "Press Banca Plano", sets: 4, reps: "5-6", orderIndex: 1 },
            { name: "Remo Pendlay", sets: 4, reps: "6-8", orderIndex: 2 },
            { name: "Press Militar", sets: 3, reps: "6-8", orderIndex: 3 },
          ],
        },
        {
          dayName: "Lower A (Fuerza)",
          focus: "Pierna Pesada",
          exercises: [
            { name: "Sentadilla", sets: 4, reps: "5-6", orderIndex: 1 },
            { name: "Peso Muerto", sets: 3, reps: "5", orderIndex: 2 },
            { name: "Zancadas", sets: 3, reps: "8-10", orderIndex: 3 },
          ],
        },
        {
          dayName: "Upper B (Hipertrofia)",
          focus: "Torso Volumen",
          exercises: [
            { name: "Press Inclinado Mancuernas", sets: 4, reps: "8-10", orderIndex: 1 },
            { name: "Remo Máquina", sets: 4, reps: "10-12", orderIndex: 2 },
            { name: "Elevación Lateral", sets: 3, reps: "12-15", orderIndex: 3 },
          ],
        },
        {
          dayName: "Lower B (Hipertrofia)",
          focus: "Pierna Volumen",
          exercises: [
            { name: "Sentadilla Búlgara", sets: 3, reps: "10-12", orderIndex: 1 },
            { name: "Leg Curl", sets: 3, reps: "12-15", orderIndex: 2 },
            { name: "Extensión de Cuádriceps", sets: 3, reps: "12-15", orderIndex: 3 },
          ],
        },
      ],
    },

    // --- RUTINA 3: FULL BODY (3 Días - Principiantes) ---
    {
      name: "Full Body (3 Días)",
      days: [
        {
          dayName: "Full Body A",
          focus: "Cuerpo Completo",
          exercises: [
            { name: "Sentadilla Goblet", sets: 3, reps: "10-12", orderIndex: 1 },
            { name: "Flexiones / Push ups", sets: 3, reps: "AMRAP", orderIndex: 2 },
            { name: "Remo con Mancuerna", sets: 3, reps: "10-12", orderIndex: 3 },
            { name: "Plancha Abdominal", sets: 3, reps: "30-60s", orderIndex: 4 },
          ],
        },
        {
          dayName: "Full Body B",
          focus: "Cuerpo Completo",
          exercises: [
            { name: "Peso Muerto", sets: 3, reps: "5-8", orderIndex: 1 },
            { name: "Press Militar", sets: 3, reps: "8-10", orderIndex: 2 },
            { name: "Jalón al Pecho", sets: 3, reps: "10-12", orderIndex: 3 },
            { name: "Sentadilla Búlgara", sets: 3, reps: "10-12", orderIndex: 4 },
          ],
        },
        {
          dayName: "Full Body C",
          focus: "Cuerpo Completo",
          exercises: [
            { name: "Press Inclinado", sets: 3, reps: "8-10", orderIndex: 1 },
            { name: "Remo Pendlay", sets: 3, reps: "8-10", orderIndex: 2 },
            { name: "Prensa de Piernas", sets: 3, reps: "10-12", orderIndex: 3 },
            { name: "Curl con Barra", sets: 3, reps: "10-12", orderIndex: 4 },
          ],
        },
      ],
    },
  ];

  // 3. Inserción en la BD
  let dayCounter = 1;
  for (const routine of routines) {
    console.log(`📦 Creando estructura para: ${routine.name}`);

    for (const day of routine.days) {
      // Insertar Día
      const [dayResult] = await db.insert(schema.workoutDays).values({
        dayNumber: dayCounter,
        dayName: `${routine.name} - ${day.dayName}`,
        focus: day.focus,
      });
      dayCounter++;
      const dayId = (dayResult as any).insertId || dayResult.insertId;

      // Insertar Ejercicios
      for (const exercise of day.exercises) {
        await db.insert(schema.exercises).values({
          workoutDayId: dayId as number,
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          orderIndex: exercise.orderIndex,
          rir: "1-2",
          notes: null,
          isSuperset: 0,
        });
      }
    }
  }

  // 4. Validación
  const workoutDaysCount = await db.select().from(schema.workoutDays);
  const exercisesCount = await db.select().from(schema.exercises);
  console.log(`📊 Total de Días de Entrenamiento: ${workoutDaysCount.length}`);
  console.log(`📊 Total de Ejercicios: ${exercisesCount.length}`);

  console.log("✅ ¡Base de datos poblada con las 3 rutinas!");
  await connection.end();
};

main().catch((err) => {
  console.error("❌ Error fatal:", err);
  process.exit(1);
});
