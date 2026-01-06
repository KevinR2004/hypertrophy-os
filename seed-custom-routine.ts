import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { customWorkoutDays, customExercises } from "./drizzle/schema";
import { eq, and } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// Nueva estructura de datos correcta con campo order
const workoutRoutine = [
  // 🟢 DÍA 1: PUSH (Pecho, Hombro, Tríceps)
  {
    dayNumber: 1,
    name: "Push (Pectoral y HSPU)",
    focus: "Pectoral, Hombro, Tríceps",
    color: "#00ff88",
    exercises: [
      { order: 1, name: "Progresión de Planche (Habilidad)", sets: 3, reps: "5-10 seg", rir: "1-2", notes: "Hacer primero. Tuck Planche o Pica.", metricType: "time" },
      { order: 2, name: "Press de Banca Inclinado", sets: 3, reps: "6-8", rir: "1-2", notes: "Énfasis pectoral superior. Controlar bajada." },
      { order: 3, name: "Press de Banca Plano", sets: 3, reps: "8-10", rir: "2", notes: "Volumen pectoral medio." },
      { order: 4, name: "Aperturas en Polea", sets: 3, reps: "12-15", rir: "1", notes: "Énfasis estiramiento." },
      { order: 5, name: "Press Militar con Mancuernas", sets: 3, reps: "8-10", rir: "2", notes: "Hombro anterior y medio." },
      { order: 6, name: "Elevaciones Laterales", sets: 4, reps: "12-15", rir: "1", notes: "Estética V-Taper." },
      { order: 7, name: "Extensión Tríceps Polea", sets: 3, reps: "10-12", rir: "1", notes: "Cabeza larga tríceps." },
      { order: 8, name: "Press Francés Barra Z", sets: 3, reps: "12-15", rir: "1", notes: "Tríceps general." }
    ]
  },
  // 🔴 DÍA 2: PULL (Espalda, Bíceps)
  {
    dayNumber: 2,
    name: "Pull (Espalda y Dominadas)",
    focus: "Espalda, Bíceps, Trapecio",
    color: "#ff006e",
    exercises: [
      { order: 1, name: "Progresión Front Lever (Habilidad)", sets: 3, reps: "5-10 seg", rir: "1-2", notes: "Hacer primero. Tuck o Negativas.", metricType: "time" },
      { order: 2, name: "Remo con Barra (Pendlay)", sets: 3, reps: "6-8", rir: "1-2", notes: "Torso paralelo al suelo." },
      { order: 3, name: "Jalón al Pecho (Ancho)", sets: 3, reps: "8-10", rir: "2", notes: "Dorsal ancho (V-Taper)." },
      { order: 4, name: "Remo en Máquina (Neutro)", sets: 3, reps: "10-12", rir: "1", notes: "Espalda media." },
      { order: 5, name: "Face Pulls", sets: 3, reps: "15-20", rir: "1", notes: "Hombro posterior/salud." },
      { order: 6, name: "Curl Bíceps Barra Z", sets: 3, reps: "8-10", rir: "1", notes: "Bíceps general." },
      { order: 7, name: "Curl Martillo Mancuernas", sets: 3, reps: "10-12", rir: "1", notes: "Braquial (Grosor)." },
      { order: 8, name: "Encogimientos (Trapecio)", sets: 3, reps: "15-20", rir: "1", notes: "Trapecio superior." }
    ]
  },
  // 🔵 DÍA 3: LEGS (Cuádriceps)
  {
    dayNumber: 3,
    name: "Legs (Cuádriceps)",
    focus: "Cuádriceps, Femorales, Gemelos",
    color: "#00d9ff",
    exercises: [
      { order: 1, name: "Sentadilla con Barra", sets: 3, reps: "6-8", rir: "1-2", notes: "Profundidad controlada." },
      { order: 2, name: "Prensa de Piernas", sets: 3, reps: "10-12", rir: "1", notes: "Pies bajos (Cuádriceps)." },
      { order: 3, name: "Extensión de Cuádriceps", sets: 3, reps: "15-20", rir: "0", notes: "Al fallo. Alto volumen." },
      { order: 4, name: "Peso Muerto Rumano", sets: 3, reps: "8-10", rir: "1", notes: "Énfasis estiramiento femoral." },
      { order: 5, name: "Curl Femoral Sentado", sets: 3, reps: "12-15", rir: "1", notes: "Femorales." },
      { order: 6, name: "Elevación Gemelos Sentado", sets: 4, reps: "15-20", rir: "1", notes: "Sóleo." },
      { order: 7, name: "Rueda Abdominal", sets: 3, reps: "10-15", rir: "1", notes: "Core." }
    ]
  },
  // 🟣 DÍA 4: UPPER (Volumen)
  {
    dayNumber: 4,
    name: "Upper (Volumen)",
    focus: "Pectoral, Espalda, Hombro, Brazos",
    color: "#b300ff",
    exercises: [
      { order: 1, name: "Progresión L-Sit (Habilidad)", sets: 3, reps: "10-15 seg", rir: "1-2", notes: "En paralelas o suelo.", metricType: "time" },
      { order: 2, name: "Press Banca Mancuernas", sets: 3, reps: "8-10", rir: "1", notes: "Pectoral general." },
      { order: 3, name: "Remo Mancuerna Una Mano", sets: 3, reps: "10-12", rir: "1", notes: "Dorsal." },
      { order: 4, name: "Press Inclinado Máquina", sets: 3, reps: "10-12", rir: "1", notes: "Pectoral superior." },
      { order: 5, name: "Jalón Pecho (Neutro)", sets: 3, reps: "12-15", rir: "1", notes: "Dorsal ancho." },
      { order: 6, name: "Curl Predicador", sets: 3, reps: "10-12", rir: "1", notes: "Aislamiento bíceps." },
      { order: 7, name: "Extensión Tríceps Overhead", sets: 3, reps: "12-15", rir: "1", notes: "Cabeza larga." }
    ]
  },
  // 🟡 DÍA 5: LOWER (Femorales)
  {
    dayNumber: 5,
    name: "Lower (Femorales)",
    focus: "Femorales, Cuádriceps, Glúteos",
    color: "#ffff00",
    exercises: [
      { order: 1, name: "Peso Muerto Convencional", sets: 3, reps: "5-8", rir: "1-2", notes: "Pesado. Femorales/Glúteo." },
      { order: 2, name: "Zancadas con Mancuernas", sets: 3, reps: "10-12", rir: "1", notes: "Cuádriceps/Glúteo." },
      { order: 3, name: "Curl Femoral Tumbado", sets: 3, reps: "12-15", rir: "1", notes: "Femorales." },
      { order: 4, name: "Extensión de Cuádriceps", sets: 3, reps: "10-12", rir: "1", notes: "Bombeo." },
      { order: 5, name: "Hip Thrust", sets: 3, reps: "15-20", rir: "1", notes: "Glúteos." },
      { order: 6, name: "Elevación Gemelos De Pie", sets: 4, reps: "15-20", rir: "1", notes: "Gastrocnemio." },
      { order: 7, name: "Elevación Piernas Colgado", sets: 3, reps: "15-20", rir: "1", notes: "Core." }
    ]
  }
];

async function seedCustomRoutine() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  // User ID for testing (adjust as needed - this should be your user ID)
  const userId = 1;

  console.log("🌱 Seeding custom routine with new structure...");
  console.log(`📊 Total days: ${workoutRoutine.length}`);

  for (const day of workoutRoutine) {
    console.log(`\n📅 Inserting Day ${day.dayNumber}: ${day.name}`);
    
    // Insert the workout day
    await db.insert(customWorkoutDays).values({
      userId,
      dayNumber: day.dayNumber,
      dayName: day.name,
      focus: day.focus,
    });

    // Get the inserted day ID using proper drizzle query
    const dayRows = await db
      .select()
      .from(customWorkoutDays)
      .where(
        and(
          eq(customWorkoutDays.userId, userId),
          eq(customWorkoutDays.dayNumber, day.dayNumber)
        )
      )
      .limit(1);
    
    const dayId = dayRows[0]?.id;

    if (!dayId) {
      console.error(`❌ Failed to get ID for Day ${day.dayNumber}`);
      continue;
    }

    console.log(`   Day ID: ${dayId}`);
    console.log(`   Exercises: ${day.exercises.length}`);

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
        metricType: (exercise as any).metricType || "reps", // 'time' para isométricos, 'reps' por defecto
      });
      console.log(`   ✓ ${exercise.order}. ${exercise.name}`);
    }
  }

  console.log("\n✅ Custom routine seeded successfully!");
  
  // Verify the data
  const totalDays = await db.select().from(customWorkoutDays);
  const totalExercises = await db.select().from(customExercises);
  console.log(`\n📊 Summary:`);
  console.log(`   Total Days: ${totalDays.length}`);
  console.log(`   Total Exercises: ${totalExercises.length}`);

  await connection.end();
}

seedCustomRoutine().catch(console.error);
