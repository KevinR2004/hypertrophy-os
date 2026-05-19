import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { workoutDays, exercises } from "./drizzle/schema";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// ========================================================================
// RUTINA DE 1 HORA: Estética V-Taper + Planche & Front Lever (7 días)
// Para sesiones de ~50-60 min con estudios intensivos
// ========================================================================

const routine1Hora = [
  // 🟢 DÍA 1: Empuje A (Planche)
  {
    dayNumber: 1,
    name: "Empuje A (Planche)",
    focus: "Pecho, Hombro, Tríceps, Planche",
    exercises: [
      { order: 1, name: "Progresión de Planche (Hold/Lean)", sets: 5, reps: "10-15 seg", rir: "2-3", notes: "Skill: 50-60% de hold máximo. Descanso largo. Sin fallo.", metricType: "time" },
      { order: 2, name: "Press Inclinado con Mancuernas", sets: 3, reps: "6-10", rir: "1-2", notes: "Pecho superior" },
      { order: 3, name: "Fondos en Paralelas (lastre)", sets: 3, reps: "8-12", rir: "1-2", notes: "Pecho/tríceps; transfiere a planche" },
      { order: 4, name: "Press Militar Sentado (Mancuernas)", sets: 3, reps: "8-12", rir: "2", notes: "Hombro" },
      { order: 5, name: "Elevaciones Laterales", sets: 3, reps: "12-15", rir: "1", notes: "Clave V-Taper, controla la bajada" },
      { order: 6, name: "Extensión de Tríceps en Polea", sets: 2, reps: "10-12", rir: "1", notes: "Cabeza larga" },
    ],
  },
  // 🔴 DÍA 2: Jalón A (Front Lever)
  {
    dayNumber: 2,
    name: "Jalón A (Front Lever)",
    focus: "Espalda, Bíceps, Front Lever",
    exercises: [
      { order: 1, name: "Progresión de Front Lever (Hold/Negativa)", sets: 5, reps: "6-8 seg", rir: "2-3", notes: "Skill: Tuck → Adv. Tuck → 1 pierna → Straddle. Negativas lentas.", metricType: "time" },
      { order: 2, name: "Dominadas con Lastre", sets: 3, reps: "6-8", rir: "1-2", notes: "V-Taper, agarre ancho" },
      { order: 3, name: "Remo con Barra (Pendlay/T-Bar)", sets: 3, reps: "8-10", rir: "1-2", notes: "Grosor de espalda" },
      { order: 4, name: "Jalón al Pecho Agarre Ancho", sets: 2, reps: "10-12", rir: "2", notes: "Dorsal ancho" },
      { order: 5, name: "Face Pulls", sets: 2, reps: "15-20", rir: "1", notes: "Salud de hombro" },
      { order: 6, name: "Curl con Barra Z", sets: 2, reps: "8-12", rir: "1", notes: "Bíceps" },
      { order: 7, name: "Curl Martillo", sets: 2, reps: "10-12", rir: "1", notes: "Braquial" },
    ],
  },
  // 🔵 DÍA 3: Piernas A (Cuádriceps) + Core
  {
    dayNumber: 3,
    name: "Piernas A (Cuádriceps) + Core",
    focus: "Cuádriceps, Femorales, Gemelos, Core",
    exercises: [
      { order: 1, name: "Sentadilla con Barra", sets: 3, reps: "6-10", rir: "2", notes: "Profundidad controlada" },
      { order: 2, name: "Prensa de Piernas", sets: 3, reps: "10-12", rir: "1", notes: "Cuádriceps" },
      { order: 3, name: "Extensión de Cuádriceps", sets: 2, reps: "12-15", rir: "1", notes: "" },
      { order: 4, name: "Curl Femoral Sentado", sets: 2, reps: "10-12", rir: "1", notes: "Balance posterior" },
      { order: 5, name: "Elevación de Gemelos", sets: 3, reps: "12-15", rir: "1", notes: "" },
      { order: 6, name: "Hollow Body Hold", sets: 3, reps: "30-45 seg", rir: "N/A", notes: "Core; transfiere a los skills", metricType: "time" },
    ],
  },
  // 🟡 DÍA 4: Empuje B (Hombro/V-Taper + Planche)
  {
    dayNumber: 4,
    name: "Empuje B (Hombro/V-Taper)",
    focus: "Hombro, Pecho, Tríceps, Planche",
    exercises: [
      { order: 1, name: "Progresión de Planche (Lean/Negativa)", sets: 5, reps: "10-15 seg", rir: "2-3", notes: "Skill: Variar estímulo vs Día 1 (leans o negativas).", metricType: "time" },
      { order: 2, name: "Press Militar de Pie con Barra", sets: 3, reps: "6-10", rir: "1-2", notes: "Fuerza de hombro" },
      { order: 3, name: "Press Inclinado en Máquina", sets: 3, reps: "8-12", rir: "1", notes: "Pecho superior" },
      { order: 4, name: "Elevaciones Laterales en Polea", sets: 3, reps: "12-15", rir: "1", notes: "V-Taper" },
      { order: 5, name: "Aperturas / Pec Deck", sets: 2, reps: "12-15", rir: "1", notes: "Estiramiento del pecho" },
      { order: 6, name: "Press Francés", sets: 2, reps: "10-12", rir: "1", notes: "Tríceps" },
    ],
  },
  // 🟣 DÍA 5: Jalón B (Grosor de Espalda + Front Lever)
  {
    dayNumber: 5,
    name: "Jalón B (Grosor de Espalda)",
    focus: "Espalda, Bíceps, Front Lever",
    exercises: [
      { order: 1, name: "Progresión de Front Lever (Variación)", sets: 5, reps: "6-8 seg", rir: "2-3", notes: "Skill: Variar respecto al Día 2.", metricType: "time" },
      { order: 2, name: "Remo con Mancuerna a una Mano", sets: 3, reps: "8-12", rir: "1-2", notes: "Grosor" },
      { order: 3, name: "Jalón Agarre Neutro", sets: 3, reps: "10-12", rir: "1", notes: "Dorsal" },
      { order: 4, name: "Pull-over en Polea", sets: 2, reps: "12-15", rir: "1", notes: "Dorsal; relevante para FL" },
      { order: 5, name: "Face Pulls", sets: 2, reps: "15-20", rir: "1", notes: "Hombro posterior" },
      { order: 6, name: "Curl en Banco Predicador", sets: 2, reps: "10-12", rir: "1", notes: "Bíceps" },
      { order: 7, name: "Curl Martillo", sets: 2, reps: "10-12", rir: "1", notes: "Braquial" },
    ],
  },
  // 🟠 DÍA 6: Piernas B (Femoral/Glúteo) + Core
  {
    dayNumber: 6,
    name: "Piernas B (Femoral/Glúteo) + Core",
    focus: "Femorales, Glúteos, Gemelos, Core",
    exercises: [
      { order: 1, name: "Peso Muerto Rumano", sets: 3, reps: "8-10", rir: "2", notes: "Énfasis en el estiramiento" },
      { order: 2, name: "Hip Thrust", sets: 3, reps: "10-15", rir: "1", notes: "Glúteo" },
      { order: 3, name: "Curl Femoral Tumbado", sets: 3, reps: "12-15", rir: "1", notes: "" },
      { order: 4, name: "Zancadas con Mancuernas", sets: 2, reps: "10-12", rir: "1", notes: "Cuádriceps/glúteo" },
      { order: 5, name: "Elevación de Gemelos de Pie", sets: 3, reps: "15-20", rir: "1", notes: "" },
      { order: 6, name: "Elevación de Piernas Colgado", sets: 3, reps: "12-15", rir: "N/A", notes: "Core dinámico" },
    ],
  },
  // ⚪ DÍA 7: Recuperación Activa / Movilidad
  {
    dayNumber: 7,
    name: "Recuperación Activa / Movilidad",
    focus: "Cardio suave, Movilidad, Flexibilidad",
    exercises: [
      { order: 1, name: "Cardio Suave (Caminata/Bici)", sets: 1, reps: "15-20 min", rir: "N/A", notes: "Intensidad baja, solo activar circulación", metricType: "time" },
      { order: 2, name: "Dislocaciones de Hombro (banda)", sets: 3, reps: "10", rir: "N/A", notes: "Movilidad de hombro completa" },
      { order: 3, name: "Estiramiento de Cadera (Split)", sets: 3, reps: "60 seg", rir: "N/A", notes: "Progresión de split frontal", metricType: "time" },
      { order: 4, name: "Estiramiento Mariposa", sets: 3, reps: "60 seg", rir: "N/A", notes: "Flexibilidad de cadera", metricType: "time" },
      { order: 5, name: "Movilidad de Muñecas", sets: 3, reps: "10", rir: "N/A", notes: "Círculos y apoyos progresivos para planche" },
      { order: 6, name: "Planche/FL Hold Ligero (opcional)", sets: 2, reps: "5-10 seg", rir: "5+", notes: "Solo 'saludar' al skill. Sin fatiga.", metricType: "time" },
    ],
  },
];

async function seedRoutine1Hora() {
  const connection = await mysql.createConnection(DATABASE_URL!);
  const db = drizzle(connection, { mode: "default" });

  console.log("🔄 INSERTANDO RUTINA DE 1 HORA: Estética V-Taper + Planche & Front Lever");
  console.log("=".repeat(60));

  // Step 1: Delete existing standard workout days and exercises
  const existingDays = await db.select().from(workoutDays);
  console.log(`\n📊 Días estándar existentes: ${existingDays.length}`);

  for (const day of existingDays) {
    await db.delete(exercises).where(eq(exercises.workoutDayId, day.id));
    console.log(`   🗑️ Ejercicios eliminados para: ${day.dayName}`);
  }
  await db.delete(workoutDays);
  console.log(`   🗑️ ${existingDays.length} días estándar eliminados`);

  console.log("\n🌱 Insertando Rutina de 1 Hora (7 días)...\n");

  // Step 2: Insert new routine
  for (const day of routine1Hora) {
    console.log(`📅 Día ${day.dayNumber}: ${day.name}`);
    console.log(`   Enfoque: ${day.focus}`);

    // Insert the workout day
    const [result] = await db.insert(workoutDays).values({
      dayNumber: day.dayNumber,
      dayName: day.name,
      focus: day.focus,
    }).$returningId();

    const dayId = result.id;

    // Insert exercises for this day
    for (const exercise of day.exercises) {
      await db.insert(exercises).values({
        workoutDayId: dayId,
        orderIndex: exercise.order,
        name: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        rir: exercise.rir,
        notes: exercise.notes || null,
        isSuperset: 0,
        metricType: (exercise as any).metricType || "reps",
      });
      console.log(`   ✅ ${exercise.order}. ${exercise.name} (${exercise.sets}×${exercise.reps})`);
    }
    console.log("");
  }

  // Step 3: Verify
  const totalDays = await db.select().from(workoutDays);
  let totalExercises = 0;
  for (const day of totalDays) {
    const dayExercises = await db.select().from(exercises).where(eq(exercises.workoutDayId, day.id));
    totalExercises += dayExercises.length;
  }

  console.log("=".repeat(60));
  console.log("📊 RESUMEN FINAL:");
  console.log(`   Total Días: ${totalDays.length}`);
  console.log(`   Total Ejercicios: ${totalExercises}`);
  console.log(`   Plan: Rutina 1 Hora - V-Taper + Planche & Front Lever`);
  console.log("=".repeat(60));

  await connection.end();
}

seedRoutine1Hora().catch(console.error);
