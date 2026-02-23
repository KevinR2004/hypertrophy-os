import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { customWorkoutDays, customExercises } from "./drizzle/schema";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// ========================================================================
// PLAN DE ENTRENAMIENTO DECISIVO 2.0:
// Estética Iron Man y Fuerza Olímpica (6 días)
// ========================================================================

const workoutRoutine = [
  // 🟢 DÍA 1: Fuerza Olímpica Superior (Empuje)
  {
    dayNumber: 1,
    name: "Fuerza Olímpica Superior (Empuje)",
    focus: "Pectoral, Hombro, Tríceps, Planche",
    color: "#00ff88",
    exercises: [
      { order: 1, name: "Progresión de Planche Hold", sets: 8, reps: "50% de Máx.", rir: "1-2", notes: "Pudding Sets: Acumular tiempo de calidad. Aplicar Ley de Irradiación (apretar la barra).", metricType: "time" },
      { order: 2, name: "Progresión de HSPU", sets: 3, reps: "6-12", rir: "1-2", notes: "Pica con pies elevados o HSPU asistida." },
      { order: 3, name: "Press de Banca Inclinado", sets: 3, reps: "6-8", rir: "1-2", notes: "Énfasis en el pectoral superior." },
      { order: 4, name: "Press de Banca Plano (Mancuernas)", sets: 3, reps: "8-10", rir: "2", notes: "Volumen para el pectoral medio." },
      { order: 5, name: "Elevaciones Laterales (Cable o Manc.)", sets: 4, reps: "12-15", rir: "1", notes: "Clave para el V-Taper. Controlar la fase negativa (excéntrica)." },
      { order: 6, name: "Extensión de Tríceps en Polea (Cuerda)", sets: 3, reps: "10-12", rir: "1", notes: "Énfasis en la cabeza larga." },
      { order: 7, name: "Press Francés con Barra Z", sets: 3, reps: "12-15", rir: "1", notes: "Tríceps general." },
    ],
  },
  // 🔴 DÍA 2: Fuerza Olímpica Tracción (Jalón)
  {
    dayNumber: 2,
    name: "Fuerza Olímpica Tracción (Jalón)",
    focus: "Espalda, Bíceps, Front Lever",
    color: "#ff006e",
    exercises: [
      { order: 1, name: "Progresión de Front Lever (Negativa Lenta)", sets: 5, reps: "1 Negativa Lenta", rir: "1-2", notes: "Excéntricos Supra-Máximos: Bajar desde invertido a horizontal en 6 seg controlados.", metricType: "time" },
      { order: 2, name: "Dominadas con Lastre", sets: 3, reps: "6-8", rir: "1-2", notes: "Clave para el V-Taper. Agarre ancho." },
      { order: 3, name: "Remo con Barra (Pendlay o T-Bar)", sets: 3, reps: "8-10", rir: "1-2", notes: "Espalda media y grosor." },
      { order: 4, name: "Jalón al Pecho (Agarre Ancho)", sets: 3, reps: "10-12", rir: "2", notes: "Énfasis en el dorsal ancho." },
      { order: 5, name: "Face Pulls", sets: 3, reps: "15-20", rir: "1", notes: "Hombro posterior y salud del manguito rotador." },
      { order: 6, name: "Curl de Bíceps con Barra Z", sets: 3, reps: "8-10", rir: "1", notes: "Bíceps general." },
      { order: 7, name: "Curl Martillo con Mancuernas", sets: 3, reps: "10-12", rir: "1", notes: "Énfasis en el braquial (grosor del brazo)." },
    ],
  },
  // 🔵 DÍA 3: Fuerza Inferior (Cuádriceps)
  {
    dayNumber: 3,
    name: "Fuerza Inferior (Cuádriceps)",
    focus: "Cuádriceps, Femorales, Gemelos, Core",
    color: "#00d9ff",
    exercises: [
      { order: 1, name: "Sentadilla con Barra (High Bar)", sets: 3, reps: "6-8", rir: "1-2", notes: "Movimiento principal. Profundidad controlada." },
      { order: 2, name: "Prensa de Piernas", sets: 3, reps: "10-12", rir: "1", notes: "Énfasis en el cuádriceps. Pies bajos y juntos." },
      { order: 3, name: "Extensión de Cuádriceps", sets: 3, reps: "15-20", rir: "0", notes: "Al fallo. Alto volumen para hipertrofia." },
      { order: 4, name: "Peso Muerto Rumano", sets: 3, reps: "8-10", rir: "1", notes: "Femorales y glúteos. Énfasis en el estiramiento." },
      { order: 5, name: "Curl Femoral Sentado", sets: 3, reps: "12-15", rir: "1", notes: "Femorales." },
      { order: 6, name: "Elevación de Gemelos Sentado", sets: 4, reps: "15-20", rir: "1", notes: "Gemelos." },
      { order: 7, name: "Hollow Body Hold", sets: 3, reps: "60 seg", rir: "1", notes: "Core Olímpico: Máxima tensión abdominal y lumbar.", metricType: "time" },
    ],
  },
  // 🟣 DÍA 4: Volumen Superior (V-Taper) + Técnica
  {
    dayNumber: 4,
    name: "Volumen Superior (V-Taper) + Técnica",
    focus: "Pectoral, Espalda, Hombro, Brazos",
    color: "#b300ff",
    exercises: [
      { order: 1, name: "Micro-Dosis Técnica (Planche/FL)", sets: 1, reps: "10 min", rir: "N/A", notes: "Grease the Groove: Práctica suave de Planche/FL (Tuck o Pica). Foco en la forma, no en la fatiga.", metricType: "time" },
      { order: 2, name: "Press Militar de Pie", sets: 3, reps: "8-10", rir: "1-2", notes: "Hombro anterior y medio." },
      { order: 3, name: "Remo con Mancuerna a una Mano", sets: 3, reps: "10-12", rir: "1", notes: "Espalda media y dorsal." },
      { order: 4, name: "Press Inclinado en Máquina", sets: 3, reps: "10-12", rir: "1", notes: "Pectoral superior." },
      { order: 5, name: "Jalón al Pecho (Agarre Neutro)", sets: 3, reps: "12-15", rir: "1", notes: "Dorsal ancho." },
      { order: 6, name: "Curl de Bíceps en Banco Predicador", sets: 3, reps: "10-12", rir: "1", notes: "Bíceps." },
      { order: 7, name: "Extensión de Tríceps por Encima de la Cabeza", sets: 3, reps: "12-15", rir: "1", notes: "Tríceps." },
    ],
  },
  // 🟡 DÍA 5: Fuerza Inferior (Femorales)
  {
    dayNumber: 5,
    name: "Fuerza Inferior (Femorales)",
    focus: "Femorales, Cuádriceps, Glúteos, Core",
    color: "#ffff00",
    exercises: [
      { order: 1, name: "Peso Muerto Convencional", sets: 3, reps: "5-8", rir: "1-2", notes: "Movimiento principal. Femorales y glúteos." },
      { order: 2, name: "Zancadas con Mancuernas", sets: 3, reps: "10-12", rir: "1", notes: "Cuádriceps y glúteos." },
      { order: 3, name: "Curl Femoral Tumbado", sets: 3, reps: "12-15", rir: "1", notes: "Femorales." },
      { order: 4, name: "Extensión de Cuádriceps", sets: 3, reps: "10-12", rir: "1", notes: "Cuádriceps." },
      { order: 5, name: "Hip Thrust", sets: 3, reps: "15-20", rir: "1", notes: "Glúteos." },
      { order: 6, name: "Elevación de Gemelos de Pie", sets: 4, reps: "15-20", rir: "1", notes: "Gemelos." },
      { order: 7, name: "Elevación de Piernas Colgado", sets: 3, reps: "15-20", rir: "1", notes: "Core Dinámico." },
    ],
  },
  // 🟠 DÍA 6: Brazos, Tendones y Flexibilidad Olímpica
  {
    dayNumber: 6,
    name: "Brazos, Tendones y Flexibilidad Olímpica",
    focus: "Bíceps, Tríceps, Tendones, Movilidad",
    color: "#ff8800",
    exercises: [
      { order: 1, name: "Curls de Bíceps Brazo Recto", sets: 3, reps: "15", rir: "1", notes: "Protocolo de Tendones: Movimiento lento y controlado. Tomar Vitamina C/Citrulina 60 min antes." },
      { order: 2, name: "Extensión de Tríceps en Polea (V-Bar)", sets: 3, reps: "10-12", rir: "1", notes: "Máximo estiramiento en la fase excéntrica." },
      { order: 3, name: "Curl Martillo con Mancuernas", sets: 3, reps: "10-12", rir: "1", notes: "Énfasis en el braquial." },
      { order: 4, name: "Elevaciones Laterales (Drop Set)", sets: 2, reps: "15 + 15", rir: "0", notes: "Alto volumen para el V-Taper." },
      { order: 5, name: "Movilidad de Hombro", sets: 3, reps: "10", rir: "N/A", notes: "Dislocaciones de Hombro (con banda o palo).", metricType: "time" },
      { order: 6, name: "Flexibilidad de Cadera", sets: 3, reps: "60 seg", rir: "N/A", notes: "Split Frontal (Progresión) y Estiramiento de Mariposa.", metricType: "time" },
      { order: 7, name: "Movilidad Activa", sets: 3, reps: "10", rir: "N/A", notes: "Levantamiento de piernas estiradas (Active Straight Leg Raise).", metricType: "time" },
    ],
  },
];

async function seedRoutineV2() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  // User ID (same as before)
  const userId = 1;

  console.log("🔄 ACTUALIZANDO RUTINA: Estética Iron Man y Fuerza Olímpica");
  console.log("=" .repeat(60));

  // Step 1: Get existing custom days for this user
  const existingDays = await db
    .select()
    .from(customWorkoutDays)
    .where(eq(customWorkoutDays.userId, userId));

  console.log(`\n📊 Días existentes encontrados: ${existingDays.length}`);

  // Step 2: Delete existing exercises for all existing days
  for (const day of existingDays) {
    await db
      .delete(customExercises)
      .where(eq(customExercises.customWorkoutDayId, day.id));
    console.log(`   🗑️ Ejercicios eliminados para: ${day.dayName}`);
  }

  // Step 3: Delete existing days
  await db
    .delete(customWorkoutDays)
    .where(eq(customWorkoutDays.userId, userId));
  console.log(`   🗑️ ${existingDays.length} días eliminados`);

  console.log("\n🌱 Insertando nueva rutina de 6 días...\n");

  // Step 4: Insert new routine
  for (const day of workoutRoutine) {
    console.log(`📅 Día ${day.dayNumber}: ${day.name}`);
    console.log(`   Enfoque: ${day.focus}`);

    // Insert the workout day
    await db.insert(customWorkoutDays).values({
      userId,
      dayNumber: day.dayNumber,
      dayName: day.name,
      focus: day.focus,
    });

    // Get the inserted day ID
    const dayRows = await db
      .select()
      .from(customWorkoutDays)
      .where(
        eq(customWorkoutDays.userId, userId)
      );

    const insertedDay = dayRows.find(d => d.dayNumber === day.dayNumber);
    const dayId = insertedDay?.id;

    if (!dayId) {
      console.error(`   ❌ Error al obtener ID para Día ${day.dayNumber}`);
      continue;
    }

    // Insert exercises for this day
    for (const exercise of day.exercises) {
      await db.insert(customExercises).values({
        customWorkoutDayId: dayId,
        orderIndex: exercise.order,
        name: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        rir: exercise.rir,
        notes: exercise.notes,
        isSuperset: 0,
        metricType: (exercise as any).metricType || "reps",
      });
      console.log(`   ✅ ${exercise.order}. ${exercise.name} (${exercise.sets}×${exercise.reps})`);
    }
    console.log("");
  }

  // Step 5: Verify
  const totalDays = await db
    .select()
    .from(customWorkoutDays)
    .where(eq(customWorkoutDays.userId, userId));
  
  let totalExercises = 0;
  for (const day of totalDays) {
    const exercises = await db
      .select()
      .from(customExercises)
      .where(eq(customExercises.customWorkoutDayId, day.id));
    totalExercises += exercises.length;
  }

  console.log("=" .repeat(60));
  console.log("📊 RESUMEN FINAL:");
  console.log(`   Total Días: ${totalDays.length}`);
  console.log(`   Total Ejercicios: ${totalExercises}`);
  console.log(`   Plan: Estética Iron Man y Fuerza Olímpica`);
  console.log("=" .repeat(60));

  await connection.end();
}

seedRoutineV2().catch(console.error);
