import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { supplements } from "./drizzle/schema";

// Datos reales del usuario - Valores estimados (puede ajustarlos con el botón editar)
const supplementsData = [
  // --- GRUPO A: PRE/POST WORKOUT (Aparecen en el Modal al finalizar rutina) ---
  {
    name: "L-Citrulline Malate 2:1",
    brand: "Nutricost",
    category: "Pre-Workout" as const,
    totalUnits: 100, // Servicios teóricos (3g por scoop)
    currentUnits: 50, // ESTIMADO: Mitad del bote
    unitType: "scoops",
    defaultDose: "2.50", // Mi dosis efectiva es 7.5g = 2.5 scoops de 3g
    trigger: "workout_end" as const,
    lowStockAlert: 15,
  },
  {
    name: "Isopure Zero Carb (Vainilla)",
    brand: "Isopure",
    category: "Post-Workout" as const,
    totalUnits: 44, // Calculado: 1.36kg total / 31g servicio
    currentUnits: 20, // ESTIMADO: Menos de la mitad
    unitType: "scoops",
    defaultDose: "1.00",
    trigger: "workout_end" as const,
    lowStockAlert: 5,
  },
  // --- GRUPO B: DIARIOS (Check manual en Dashboard) ---
  {
    name: "Creatina Monohidratada",
    brand: "MEG Nutrition",
    category: "General Health" as const,
    totalUnits: 49, // 300g / 6.1g servicio
    currentUnits: 25, // ESTIMADO
    unitType: "scoops",
    defaultDose: "1.00",
    trigger: "daily_dashboard" as const,
    lowStockAlert: 7,
  },
  {
    name: "Restore (Cortisol Support)",
    brand: "Sascha Fitness",
    category: "Sleep" as const,
    totalUnits: 120, // Total cápsulas
    currentUnits: 60, // ESTIMADO
    unitType: "caps",
    defaultDose: "4.00", // Dosis completa nocturna
    trigger: "daily_dashboard" as const,
    lowStockAlert: 12, // Avisar 3 días antes
  },
  {
    name: "Omega 3 Fish Oil",
    brand: "Windmill",
    category: "General Health" as const,
    totalUnits: 90, // Total softgels
    currentUnits: 45, // ESTIMADO
    unitType: "softgels",
    defaultDose: "3.00", // Desayuno + Almuerzo + Cena
    trigger: "daily_dashboard" as const,
    lowStockAlert: 9,
  },
  // --- GRUPO C: OPCIONALES ---
  {
    name: "Caffeine Caps (100mg)",
    brand: "Gold Nutrition",
    category: "Stimulant" as const,
    totalUnits: 90,
    currentUnits: 90, // ESTIMADO: Nuevo
    unitType: "caps",
    defaultDose: "0.00", // Por defecto 0 (Desmarcado), usuario lo marca si la usa
    trigger: "workout_end" as const,
    lowStockAlert: 10,
  },
];

async function seedSupplements() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL!);
  const db = drizzle(connection);

  // Obtener el userId del owner (usuario principal)
  const [users] = await connection.execute(
    "SELECT id FROM users WHERE openId = ? LIMIT 1",
    [process.env.OWNER_OPEN_ID]
  );
  
  const userRows = users as any[];
  if (userRows.length === 0) {
    console.log("❌ No se encontró el usuario owner. Asegúrate de haber iniciado sesión al menos una vez.");
    await connection.end();
    return;
  }
  
  const userId = userRows[0].id;
  console.log(`✅ Usuario encontrado: ID ${userId}`);

  // Limpiar suplementos existentes del usuario
  await connection.execute("DELETE FROM supplement_logs WHERE user_id = ?", [userId]);
  await connection.execute("DELETE FROM supplements WHERE user_id = ?", [userId]);
  console.log("🗑️ Suplementos anteriores eliminados");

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
    console.log(`✅ ${supp.name} - ${supp.currentUnits}/${supp.totalUnits} ${supp.unitType}`);
  }

  console.log("\n🎉 Seed de suplementos completado!");
  console.log("📝 Puedes ajustar las cantidades con el botón 'Editar' en la app.");
  
  await connection.end();
}

seedSupplements().catch(console.error);
