import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { supplements } from "./drizzle/schema";

// ========================================================================
// PROTOCOLO DE SUPLEMENTACIÓN v2: Estética Iron Man y Fuerza Olímpica
// ========================================================================
// Cambios respecto a v1:
// - Citrulina: 3 scoops (~8g Malato) en vez de 2.5, solo Lun/Mar/Jue/Sáb
// - Vitamina C: NUEVO (500mg, 45-60 min pre-entreno, Lun/Mar/Jue/Sáb)
// - Cafeína: 1 cápsula (100mg), solo Lun/Mar/Jue/Sáb (antes era opcional)
// - Restore: 2-4 cápsulas, solo Miérc/Vier/noches de estrés (antes era diario)
// - Creatina y Omega 3: Sin cambios
// ========================================================================

const supplementsData = [
  // --- GRUPO A: PRE-WORKOUT (45-60 min antes, Lun/Mar/Jue/Sáb) ---
  {
    name: "L-Citrulina Malato 2:1",
    brand: "Nutricost",
    category: "Pre-Workout" as const,
    totalUnits: 100,
    currentUnits: 50, // ESTIMADO
    unitType: "scoops",
    defaultDose: "3.00", // ACTUALIZADO: 3 scoops (~8g Malato) - Dosis ergogénica real
    trigger: "workout_end" as const,
    lowStockAlert: 15,
  },
  {
    name: "Vitamina C (500mg)",
    brand: "Genérico",
    category: "Pre-Workout" as const,
    totalUnits: 60, // Tabletas típicas
    currentUnits: 60, // NUEVO
    unitType: "tabs",
    defaultDose: "1.00", // 1 tableta de 500mg
    trigger: "workout_end" as const,
    lowStockAlert: 10,
  },
  {
    name: "Cafeína (100mg)",
    brand: "Gold Nutrition",
    category: "Stimulant" as const,
    totalUnits: 90,
    currentUnits: 90, // ESTIMADO
    unitType: "caps",
    defaultDose: "1.00", // ACTUALIZADO: 1 cápsula (antes era 0/opcional)
    trigger: "workout_end" as const,
    lowStockAlert: 10,
  },
  // --- GRUPO B: POST-WORKOUT ---
  {
    name: "Isopure Zero Carb (Vainilla)",
    brand: "Isopure",
    category: "Post-Workout" as const,
    totalUnits: 44,
    currentUnits: 20, // ESTIMADO
    unitType: "scoops",
    defaultDose: "1.00",
    trigger: "workout_end" as const,
    lowStockAlert: 5,
  },
  // --- GRUPO C: DIARIOS ---
  {
    name: "Creatina Monohidratada",
    brand: "MEG Nutrition / Molto",
    category: "General Health" as const,
    totalUnits: 49,
    currentUnits: 25, // ESTIMADO
    unitType: "scoops",
    defaultDose: "1.00", // 5g diario (post-entreno o con cena)
    trigger: "daily_dashboard" as const,
    lowStockAlert: 7,
  },
  {
    name: "Omega 3 Fish Oil",
    brand: "Windmill",
    category: "General Health" as const,
    totalUnits: 90,
    currentUnits: 45, // ESTIMADO
    unitType: "softgels",
    defaultDose: "3.00", // 3 cápsulas diario con comida
    trigger: "daily_dashboard" as const,
    lowStockAlert: 9,
  },
  // --- GRUPO D: RECUPERACIÓN (Solo Miérc/Vier/noches de estrés) ---
  {
    name: "Restore (Ashwagandha)",
    brand: "Sascha Fitness",
    category: "Sleep" as const,
    totalUnits: 120,
    currentUnits: 60, // ESTIMADO
    unitType: "caps",
    defaultDose: "2.00", // ACTUALIZADO: 2-4 cápsulas (antes era 4 fijo)
    trigger: "daily_dashboard" as const,
    lowStockAlert: 12,
  },
];

async function seedSupplementsV2() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL!);
  const db = drizzle(connection);

  // Obtener el userId del owner
  const [users] = await connection.execute(
    "SELECT id FROM users WHERE openId = ? LIMIT 1",
    [process.env.OWNER_OPEN_ID]
  );
  
  const userRows = users as any[];
  if (userRows.length === 0) {
    console.log("❌ No se encontró el usuario owner.");
    await connection.end();
    return;
  }
  
  const userId = userRows[0].id;
  console.log(`✅ Usuario encontrado: ID ${userId}`);

  // Limpiar suplementos existentes
  await connection.execute("DELETE FROM supplement_logs WHERE user_id = ?", [userId]);
  await connection.execute("DELETE FROM supplements WHERE user_id = ?", [userId]);
  console.log("🗑️ Suplementos anteriores eliminados\n");

  console.log("💊 PROTOCOLO v2: Estética Iron Man y Fuerza Olímpica");
  console.log("=" .repeat(55));

  // Insertar nuevos suplementos
  for (const supp of supplementsData) {
    await db.insert(supplements).values({
      userId,
      name: supp.name,
      brand: supp.brand,
      category: supp.category,
      totalUnits: supp.totalUnits,
      currentUnits: supp.currentUnits,
      unitType: supp.unitType,
      defaultDose: supp.defaultDose,
      trigger: supp.trigger,
      lowStockAlert: supp.lowStockAlert,
    });
    console.log(`   ✅ ${supp.name} (${supp.brand}) - ${supp.defaultDose} ${supp.unitType}/dosis`);
  }

  console.log("\n" + "=" .repeat(55));
  console.log(`📊 Total suplementos: ${supplementsData.length}`);
  console.log("📝 Timing: Pre-Workout 45-60 min antes (Lun/Mar/Jue/Sáb)");
  console.log("📝 Restore: Solo Miérc/Vier/noches de estrés");
  console.log("📝 Puedes ajustar cantidades con el botón 'Editar' en la app.");
  
  await connection.end();
}

seedSupplementsV2().catch(console.error);
