import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { customWorkoutDays, customExercises } from "./drizzle/schema";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

async function seedCustomRoutine() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  // User ID for testing (adjust as needed - this should be your user ID)
  const userId = 1;

  console.log("🌱 Seeding custom routine for user...");

  // Día 1: Push (Pectoral y HSPU)
  const day1Result = await db.insert(customWorkoutDays).values({
    userId,
    dayNumber: 1,
    dayName: "Push (Pectoral y HSPU)",
    focus: "Pectoral, Hombro, Tríceps",
  });

  // Get the inserted ID from the result
  const day1Rows = await db.select().from(customWorkoutDays).where((t) => t.userId === userId && t.dayNumber === 1).limit(1);
  const day1Id = day1Rows[0]?.id;

  await db.insert(customExercises).values([
    {
      customWorkoutDayId: day1Id,
      orderIndex: 1,
      name: "Progresión de Tuck Planche o Planche",
      sets: 3,
      reps: "5-10 seg",
      rir: "1-2",
      notes: "Hacer primero. Pica con pies elevados. (10 min)",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day1Id,
      orderIndex: 2,
      name: "Press de Banca Inclinado",
      sets: 3,
      reps: "6-8",
      rir: "1-2",
      notes: "Énfasis en el pectoral superior. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day1Id,
      orderIndex: 3,
      name: "Press Militar con Mancuernas",
      sets: 3,
      reps: "8-10",
      rir: "2",
      notes: "Hombro anterior y medio. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day1Id,
      orderIndex: 4,
      name: "SS: Aperturas en Polea + Elevaciones Laterales",
      sets: 3,
      reps: "12-15",
      rir: "1",
      notes: "SS: Pectoral y Hombro Medio (V-Taper). Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day1Id,
      orderIndex: 5,
      name: "SS: Extensión de Tríceps en Polea + Press Francés",
      sets: 3,
      reps: "10-12",
      rir: "1",
      notes: "SS: Tríceps. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day1Id,
      orderIndex: 6,
      name: "HSPU",
      sets: 3,
      reps: "5-8",
      rir: "1-2",
      notes: "HSPU (Pica con pies elevados o Progresión asistida). Descanso 60s.",
      isSuperset: 0,
    },
  ]);

  // Día 2: Pull (Espalda y Dominadas)
  await db.insert(customWorkoutDays).values({
    userId,
    dayNumber: 2,
    dayName: "Pull (Espalda y Dominadas)",
    focus: "Espalda, Bíceps, Trapecio",
  });

  const day2Rows = await db.select().from(customWorkoutDays).where((t) => t.userId === userId && t.dayNumber === 2).limit(1);
  const day2Id = day2Rows[0]?.id;

  await db.insert(customExercises).values([
    {
      customWorkoutDayId: day2Id,
      orderIndex: 1,
      name: "Progresión de Tuck Front Lever o Front Lever",
      sets: 3,
      reps: "5-10 seg",
      rir: "1-2",
      notes: "Hacer primero. Negativas. (10 min)",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day2Id,
      orderIndex: 2,
      name: "Remo con Barra (Pendlay)",
      sets: 3,
      reps: "6-8",
      rir: "1-2",
      notes: "Espalda media y grosor. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day2Id,
      orderIndex: 3,
      name: "Jalón al Pecho (Agarre Ancho)",
      sets: 3,
      reps: "8-10",
      rir: "2",
      notes: "Énfasis en el dorsal ancho (V-Taper). Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day2Id,
      orderIndex: 4,
      name: "SS: Remo en Máquina + Face Pulls",
      sets: 3,
      reps: "10-12",
      rir: "1",
      notes: "SS: Espalda media y Hombro Posterior. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day2Id,
      orderIndex: 5,
      name: "SS: Curl de Bíceps con Barra Z + Curl Martillo",
      sets: 3,
      reps: "8-12",
      rir: "1",
      notes: "SS: Bíceps y Braquial. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day2Id,
      orderIndex: 6,
      name: "Dominadas con Lastre",
      sets: 3,
      reps: "5-8",
      rir: "1-2",
      notes: "Dominadas (Progresión de fuerza). Descanso 60s.",
      isSuperset: 0,
    },
  ]);

  // Día 3: Legs (Cuádriceps)
  await db.insert(customWorkoutDays).values({
    userId,
    dayNumber: 3,
    dayName: "Legs (Cuádriceps)",
    focus: "Cuádriceps, Femorales, Gemelos",
  });

  const day3Rows = await db.select().from(customWorkoutDays).where((t) => t.userId === userId && t.dayNumber === 3).limit(1);
  const day3Id = day3Rows[0]?.id;

  await db.insert(customExercises).values([
    {
      customWorkoutDayId: day3Id,
      orderIndex: 1,
      name: "Sentadilla con Barra",
      sets: 3,
      reps: "6-8",
      rir: "1-2",
      notes: "Movimiento principal. Profundidad controlada. Descanso 120-180s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day3Id,
      orderIndex: 2,
      name: "Prensa de Piernas",
      sets: 3,
      reps: "10-12",
      rir: "1",
      notes: "Énfasis en el cuádriceps. Pies bajos. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day3Id,
      orderIndex: 3,
      name: "SS: Extensión de Cuádriceps + Curl Femoral Sentado",
      sets: 3,
      reps: "12-20",
      rir: "0-1",
      notes: "SS: Cuádriceps y Femorales. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day3Id,
      orderIndex: 4,
      name: "Peso Muerto Rumano",
      sets: 3,
      reps: "8-10",
      rir: "1",
      notes: "Femorales y glúteos. Énfasis en el estiramiento. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day3Id,
      orderIndex: 5,
      name: "SS: Elevación de Gemelos Sentado + Rueda Abdominal",
      sets: 3,
      reps: "15-20",
      rir: "1",
      notes: "SS: Gemelos y Core. Descanso 60s.",
      isSuperset: 1,
    },
  ]);

  // Día 4: Upper (Volumen)
  await db.insert(customWorkoutDays).values({
    userId,
    dayNumber: 4,
    dayName: "Upper (Volumen)",
    focus: "Pectoral, Espalda, Hombro, Brazos",
  });

  const day4Rows = await db.select().from(customWorkoutDays).where((t) => t.userId === userId && t.dayNumber === 4).limit(1);
  const day4Id = day4Rows[0]?.id;

  await db.insert(customExercises).values([
    {
      customWorkoutDayId: day4Id,
      orderIndex: 1,
      name: "Progresión de L-Sit",
      sets: 3,
      reps: "10-15 seg",
      rir: "1-2",
      notes: "Hacer primero. L-Sit en paralelas o suelo. (10 min)",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day4Id,
      orderIndex: 2,
      name: "Press de Banca Plano con Mancuernas",
      sets: 3,
      reps: "8-10",
      rir: "1",
      notes: "Pectoral general. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day4Id,
      orderIndex: 3,
      name: "Remo con Mancuerna a una Mano",
      sets: 3,
      reps: "10-12",
      rir: "1",
      notes: "Espalda media y dorsal. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day4Id,
      orderIndex: 4,
      name: "SS: Press Inclinado en Máquina + Jalón al Pecho",
      sets: 3,
      reps: "10-15",
      rir: "1",
      notes: "SS: Pectoral superior y Dorsal. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day4Id,
      orderIndex: 5,
      name: "SS: Curl de Bíceps en Banco Predicador + Extensión de Tríceps",
      sets: 3,
      reps: "10-15",
      rir: "1",
      notes: "SS: Brazos. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day4Id,
      orderIndex: 6,
      name: "Elevaciones Laterales en Polea",
      sets: 3,
      reps: "15-20",
      rir: "0",
      notes: "Al fallo. Hombro medio (V-Taper). Descanso 60s.",
      isSuperset: 0,
    },
  ]);

  // Día 5: Lower (Femorales)
  await db.insert(customWorkoutDays).values({
    userId,
    dayNumber: 5,
    dayName: "Lower (Femorales)",
    focus: "Femorales, Cuádriceps, Glúteos",
  });

  const day5Rows = await db.select().from(customWorkoutDays).where((t) => t.userId === userId && t.dayNumber === 5).limit(1);
  const day5Id = day5Rows[0]?.id;

  await db.insert(customExercises).values([
    {
      customWorkoutDayId: day5Id,
      orderIndex: 1,
      name: "Peso Muerto Convencional",
      sets: 3,
      reps: "5-8",
      rir: "1-2",
      notes: "Movimiento principal. Femorales y glúteos. Descanso 120-180s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day5Id,
      orderIndex: 2,
      name: "Zancadas con Mancuernas",
      sets: 3,
      reps: "10-12",
      rir: "1",
      notes: "Cuádriceps y glúteos. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day5Id,
      orderIndex: 3,
      name: "SS: Curl Femoral Tumbado + Extensión de Cuádriceps",
      sets: 3,
      reps: "10-15",
      rir: "1",
      notes: "SS: Femorales y Cuádriceps. Descanso 60s.",
      isSuperset: 1,
    },
    {
      customWorkoutDayId: day5Id,
      orderIndex: 4,
      name: "Hip Thrust (Empuje de Cadera)",
      sets: 3,
      reps: "15-20",
      rir: "1",
      notes: "Glúteos. Descanso 90-120s.",
      isSuperset: 0,
    },
    {
      customWorkoutDayId: day5Id,
      orderIndex: 5,
      name: "SS: Elevación de Gemelos de Pie + Elevación de Piernas Colgado",
      sets: 3,
      reps: "15-20",
      rir: "1",
      notes: "SS: Gemelos y Core. Descanso 60s.",
      isSuperset: 1,
    },
  ]);

  console.log("✅ Custom routine seeded successfully!");
  await connection.end();
}

seedCustomRoutine().catch(console.error);
