import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { customExercises } from "./drizzle/schema";
import { eq, like } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// URLs de video de YouTube embebibles para la rutina v2
// Formato: https://www.youtube.com/embed/VIDEO_ID
const exerciseMediaMap: Record<string, { videoUrl?: string }> = {
  // DÍA 1: Fuerza Olímpica Superior (Empuje)
  "Progresión de Planche Hold": {
    videoUrl: "https://www.youtube.com/embed/UZzKSm1NIKQ", // Planche progression
  },
  "Progresión de HSPU": {
    videoUrl: "https://www.youtube.com/embed/tQhrk6WMcKw", // HSPU progression
  },
  "Press de Banca Inclinado": {
    videoUrl: "https://www.youtube.com/embed/SrqOu55lrYU", // Incline bench press
  },
  "Press de Banca Plano": {
    videoUrl: "https://www.youtube.com/embed/VmB1G1K7v94", // Dumbbell bench press
  },
  "Elevaciones Laterales": {
    videoUrl: "https://www.youtube.com/embed/3VcKaXpzqRo", // Lateral raises
  },
  "Extensión de Tríceps en Polea (Cuerda)": {
    videoUrl: "https://www.youtube.com/embed/2-LAMcpzODU", // Tricep pushdown rope
  },
  "Press Francés": {
    videoUrl: "https://www.youtube.com/embed/d_KZxkY_0cM", // Skull crushers
  },

  // DÍA 2: Fuerza Olímpica Tracción (Jalón)
  "Progresión de Front Lever": {
    videoUrl: "https://www.youtube.com/embed/K3EwjmqsPnw", // Front lever progression
  },
  "Dominadas con Lastre": {
    videoUrl: "https://www.youtube.com/embed/Hdc7Mw6BIEE", // Weighted pull-ups
  },
  "Remo con Barra": {
    videoUrl: "https://www.youtube.com/embed/kBWAon7ItDw", // Barbell row
  },
  "Jalón al Pecho": {
    videoUrl: "https://www.youtube.com/embed/CAwf7n6Luuc", // Lat pulldown
  },
  "Face Pulls": {
    videoUrl: "https://www.youtube.com/embed/rep-qVOkqgk", // Face pulls
  },
  "Curl de Bíceps con Barra Z": {
    videoUrl: "https://www.youtube.com/embed/kwG2ipFRgfo", // EZ bar curl
  },
  "Curl Martillo": {
    videoUrl: "https://www.youtube.com/embed/zC3nLlEvin4", // Hammer curl
  },

  // DÍA 3: Fuerza Inferior (Cuádriceps)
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
  "Curl Femoral Sentado": {
    videoUrl: "https://www.youtube.com/embed/1Tq3QdYUuHs", // Seated leg curl
  },
  "Elevación de Gemelos Sentado": {
    videoUrl: "https://www.youtube.com/embed/JbyjNymZOt0", // Seated calf raise
  },
  "Hollow Body Hold": {
    videoUrl: "https://www.youtube.com/embed/LlDNPQMoaXo", // Hollow body hold
  },

  // DÍA 4: Volumen Superior (V-Taper) + Técnica
  "Micro-Dosis Técnica": {
    videoUrl: "https://www.youtube.com/embed/UZzKSm1NIKQ", // Planche/FL technique
  },
  "Press Militar de Pie": {
    videoUrl: "https://www.youtube.com/embed/qEwKCR5JCog", // Overhead press
  },
  "Remo con Mancuerna a una Mano": {
    videoUrl: "https://www.youtube.com/embed/pYcpY20QaE8", // One arm dumbbell row
  },
  "Press Inclinado en Máquina": {
    videoUrl: "https://www.youtube.com/embed/SrqOu55lrYU", // Incline machine press
  },
  "Curl de Bíceps en Banco Predicador": {
    videoUrl: "https://www.youtube.com/embed/fIWP-FRFNU0", // Preacher curl
  },
  "Extensión de Tríceps por Encima": {
    videoUrl: "https://www.youtube.com/embed/YbX7Wd8jQ-Q", // Overhead tricep extension
  },

  // DÍA 5: Fuerza Inferior (Femorales)
  "Peso Muerto Convencional": {
    videoUrl: "https://www.youtube.com/embed/op9kVnSso6Q", // Conventional deadlift
  },
  "Zancadas": {
    videoUrl: "https://www.youtube.com/embed/D7KaRcUTQeE", // Lunges
  },
  "Curl Femoral Tumbado": {
    videoUrl: "https://www.youtube.com/embed/1Tq3QdYUuHs", // Lying leg curl
  },
  "Hip Thrust": {
    videoUrl: "https://www.youtube.com/embed/SEdqd1n0cvg", // Hip thrust
  },
  "Elevación de Gemelos de Pie": {
    videoUrl: "https://www.youtube.com/embed/YMU4_LKZR2I", // Standing calf raise
  },
  "Elevación de Piernas Colgado": {
    videoUrl: "https://www.youtube.com/embed/hdng3Nm1x_E", // Hanging leg raise
  },

  // DÍA 6: Brazos, Tendones y Flexibilidad Olímpica
  "Curls de Bíceps Brazo Recto": {
    videoUrl: "https://www.youtube.com/embed/kwG2ipFRgfo", // Straight arm bicep curl
  },
  "Extensión de Tríceps en Polea (V-Bar)": {
    videoUrl: "https://www.youtube.com/embed/2-LAMcpzODU", // V-bar pushdown
  },
  "Movilidad de Hombro": {
    videoUrl: "https://www.youtube.com/embed/lOCse3urMFA", // Shoulder dislocations
  },
  "Flexibilidad de Cadera": {
    videoUrl: "https://www.youtube.com/embed/JBHzXF-mVjY", // Hip flexibility
  },
  "Movilidad Activa": {
    videoUrl: "https://www.youtube.com/embed/owNBsJLr1Ys", // Active straight leg raise
  },
};

async function seedMediaUrlsV2() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  console.log("🎬 Actualizando URLs de media para rutina v2...\n");

  let updated = 0;
  let notFound = 0;

  for (const [exerciseName, media] of Object.entries(exerciseMediaMap)) {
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
        })
        .where(eq(customExercises.id, exercise.id));
      
      console.log(`   ✅ ${exercise.name} → 🎬 Video`);
      updated++;
    }
  }

  console.log(`\n📊 Resumen:`);
  console.log(`   Actualizados: ${updated}`);
  console.log(`   No encontrados: ${notFound}`);

  await connection.end();
}

seedMediaUrlsV2().catch(console.error);
