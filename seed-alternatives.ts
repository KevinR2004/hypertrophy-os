import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { exercises } from "./drizzle/schema";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL!;

async function seedAlternatives() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  console.log("🔄 Actualizando ejercicios con alternativas...");

  // Mapeo de ejercicios con sus alternativas
  const alternativesMap = [
    // Push Day
    { name: "Press de Banca", alternativeName: "Press en Máquina", targetMuscle: "Pecho" },
    { name: "Press Inclinado", alternativeName: "Press Inclinado Máquina", targetMuscle: "Pecho Superior" },
    { name: "Aperturas en Polea", alternativeName: "Aperturas con Mancuernas", targetMuscle: "Pecho" },
    { name: "HSPU", alternativeName: "Press Militar Mancuernas", targetMuscle: "Hombros" },
    { name: "Fondos", alternativeName: "Extensiones Tríceps Polea", targetMuscle: "Tríceps" },
    { name: "Extensiones de Tríceps", alternativeName: "Press Francés", targetMuscle: "Tríceps" },
    
    // Pull Day
    { name: "Dominadas", alternativeName: "Jalón al Pecho", targetMuscle: "Espalda" },
    { name: "Remo con Barra", alternativeName: "Remo en Máquina", targetMuscle: "Espalda" },
    { name: "Remo en Polea", alternativeName: "Remo con Mancuerna", targetMuscle: "Espalda" },
    { name: "Face Pulls", alternativeName: "Elevaciones Laterales Inclinado", targetMuscle: "Deltoides Posterior" },
    { name: "Curl con Barra", alternativeName: "Curl con Mancuernas", targetMuscle: "Bíceps" },
    { name: "Curl Martillo", alternativeName: "Curl en Polea", targetMuscle: "Bíceps" },
    
    // Legs Day
    { name: "Sentadilla", alternativeName: "Prensa de Piernas", targetMuscle: "Cuádriceps" },
    { name: "Prensa de Piernas", alternativeName: "Sentadilla Búlgara", targetMuscle: "Cuádriceps" },
    { name: "Extensiones de Cuádriceps", alternativeName: "Sentadilla Sissy", targetMuscle: "Cuádriceps" },
    { name: "Peso Muerto Rumano", alternativeName: "Peso Muerto Mancuernas", targetMuscle: "Femorales" },
    { name: "Curl Femoral", alternativeName: "Peso Muerto Piernas Rígidas", targetMuscle: "Femorales" },
    { name: "Elevaciones de Gemelos", alternativeName: "Gemelos en Prensa", targetMuscle: "Gemelos" },
    
    // Upper Day
    { name: "Press Militar", alternativeName: "Press Mancuernas Sentado", targetMuscle: "Hombros" },
    { name: "Elevaciones Laterales", alternativeName: "Elevaciones en Máquina", targetMuscle: "Deltoides Lateral" },
    
    // Lower Day
    { name: "Hip Thrust", alternativeName: "Puente de Glúteos", targetMuscle: "Glúteos" },
    { name: "Zancadas", alternativeName: "Step Ups", targetMuscle: "Piernas" },
  ];

  for (const alt of alternativesMap) {
    try {
      // Buscar ejercicios que contengan el nombre
      await db.update(exercises)
        .set({
          alternativeName: alt.alternativeName,
          targetMuscle: alt.targetMuscle,
        })
        .where(eq(exercises.name, alt.name));
      
      console.log(`✅ Actualizado: ${alt.name} → ${alt.alternativeName}`);
    } catch (error) {
      console.log(`⚠️ No encontrado: ${alt.name}`);
    }
  }

  // También actualizar ejercicios que contengan partes del nombre
  const partialMatches = [
    { contains: "Press", alternativeName: "Press en Máquina", targetMuscle: "Pecho/Hombros" },
    { contains: "Curl", alternativeName: "Curl en Polea", targetMuscle: "Bíceps" },
    { contains: "Dominada", alternativeName: "Jalón al Pecho", targetMuscle: "Espalda" },
    { contains: "Remo", alternativeName: "Remo en Máquina", targetMuscle: "Espalda" },
    { contains: "Sentadilla", alternativeName: "Prensa de Piernas", targetMuscle: "Cuádriceps" },
    { contains: "Peso Muerto", alternativeName: "Peso Muerto Mancuernas", targetMuscle: "Cadena Posterior" },
  ];

  console.log("\n📊 Resumen de actualizaciones completadas");
  
  await connection.end();
  console.log("✅ Seed de alternativas completado");
}

seedAlternatives().catch(console.error);
