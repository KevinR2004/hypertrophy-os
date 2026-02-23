import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { customExercises } from "./drizzle/schema";
import { eq, like } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// URLs de video de YouTube embebibles para ejercicios populares
// Formato: https://www.youtube.com/embed/VIDEO_ID
const exerciseMediaMap: Record<string, { videoUrl?: string; imageUrl?: string }> = {
  // DÍA 1: PUSH
  "Progresión de Planche": {
    videoUrl: "https://www.youtube.com/embed/UZzKSm1NIKQ", // Planche progression tutorial
  },
  "Press de Banca Inclinado": {
    videoUrl: "https://www.youtube.com/embed/SrqOu55lrYU", // Incline bench press
  },
  "Press de Banca Plano": {
    videoUrl: "https://www.youtube.com/embed/rT7DgCr-3pg", // Bench press
  },
  "Aperturas en Polea": {
    videoUrl: "https://www.youtube.com/embed/WEM9FCIPlxQ", // Cable flyes
  },
  "Press Militar": {
    videoUrl: "https://www.youtube.com/embed/qEwKCR5JCog", // Overhead press
  },
  "Elevaciones Laterales": {
    videoUrl: "https://www.youtube.com/embed/3VcKaXpzqRo", // Lateral raises
  },
  "Extensión Tríceps Polea": {
    videoUrl: "https://www.youtube.com/embed/2-LAMcpzODU", // Tricep pushdown
  },
  "Press Francés": {
    videoUrl: "https://www.youtube.com/embed/d_KZxkY_0cM", // Skull crushers
  },

  // DÍA 2: PULL
  "Progresión Front Lever": {
    videoUrl: "https://www.youtube.com/embed/K3EwjmqsPnw", // Front lever progression
  },
  "Remo con Barra": {
    videoUrl: "https://www.youtube.com/embed/kBWAon7ItDw", // Barbell row
  },
  "Jalón al Pecho": {
    videoUrl: "https://www.youtube.com/embed/CAwf7n6Luuc", // Lat pulldown
  },
  "Remo en Máquina": {
    videoUrl: "https://www.youtube.com/embed/roCP6wCXPqo", // Machine row
  },
  "Face Pulls": {
    videoUrl: "https://www.youtube.com/embed/rep-qVOkqgk", // Face pulls
  },
  "Curl Bíceps Barra Z": {
    videoUrl: "https://www.youtube.com/embed/kwG2ipFRgfo", // EZ bar curl
  },
  "Curl Martillo": {
    videoUrl: "https://www.youtube.com/embed/zC3nLlEvin4", // Hammer curl
  },

  // DÍA 3: LEGS
  "Sentadilla con Barra": {
    videoUrl: "https://www.youtube.com/embed/bEv6CCg2BC8", // Barbell squat
  },
  "Prensa de Piernas": {
    videoUrl: "https://www.youtube.com/embed/IZxyjW7MPJQ", // Leg press
  },
  "Extensión de Cuádriceps": {
    videoUrl: "https://www.youtube.com/embed/YyvSfVjQeL0", // Leg extension
  },
  "Peso Muerto Rumano": {
    videoUrl: "https://www.youtube.com/embed/7j-2w4-P14I", // Romanian deadlift
  },
  "Curl Femoral": {
    videoUrl: "https://www.youtube.com/embed/1Tq3QdYUuHs", // Leg curl
  },
  "Rueda Abdominal": {
    videoUrl: "https://www.youtube.com/embed/rqiTPdK1c_I", // Ab wheel rollout
  },

  // DÍA 4: UPPER
  "Progresión L-Sit": {
    videoUrl: "https://www.youtube.com/embed/IUZJoSP66HI", // L-sit progression
  },
  "Press Banca Mancuernas": {
    videoUrl: "https://www.youtube.com/embed/VmB1G1K7v94", // Dumbbell bench press
  },
  "Remo Mancuerna Una Mano": {
    videoUrl: "https://www.youtube.com/embed/pYcpY20QaE8", // One arm dumbbell row
  },
  "Curl Predicador": {
    videoUrl: "https://www.youtube.com/embed/fIWP-FRFNU0", // Preacher curl
  },

  // DÍA 5: LOWER
  "Peso Muerto Convencional": {
    videoUrl: "https://www.youtube.com/embed/op9kVnSso6Q", // Conventional deadlift
  },
  "Zancadas": {
    videoUrl: "https://www.youtube.com/embed/D7KaRcUTQeE", // Lunges
  },
  "Hip Thrust": {
    videoUrl: "https://www.youtube.com/embed/SEdqd1n0cvg", // Hip thrust
  },
  "Elevación Piernas Colgado": {
    videoUrl: "https://www.youtube.com/embed/hdng3Nm1x_E", // Hanging leg raise
  },
};

async function seedMediaUrls() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  console.log("🎬 Actualizando URLs de media para ejercicios...\n");

  let updated = 0;
  let notFound = 0;

  for (const [exerciseName, media] of Object.entries(exerciseMediaMap)) {
    // Buscar ejercicios que contengan el nombre (búsqueda parcial)
    const exercises = await db
      .select()
      .from(customExercises)
      .where(like(customExercises.name, `%${exerciseName}%`));

    if (exercises.length === 0) {
      console.log(`   ⚠️ No encontrado: "${exerciseName}"`);
      notFound++;
      continue;
    }

    for (const exercise of exercises) {
      await db
        .update(customExercises)
        .set({
          videoUrl: media.videoUrl || null,
          imageUrl: media.imageUrl || null,
        })
        .where(eq(customExercises.id, exercise.id));
      
      console.log(`   ✅ ${exercise.name} → ${media.videoUrl ? '🎬 Video' : ''} ${media.imageUrl ? '🖼️ Imagen' : ''}`);
      updated++;
    }
  }

  console.log(`\n📊 Resumen:`);
  console.log(`   Actualizados: ${updated}`);
  console.log(`   No encontrados: ${notFound}`);

  await connection.end();
}

seedMediaUrls().catch(console.error);
