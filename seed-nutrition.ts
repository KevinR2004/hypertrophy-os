import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { nutritionPlans, nutritionMeals, nutritionItems } from "./drizzle/schema";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// Plan de Nutrición "Proyecto Superhéroe" (2,500 kcal, Hipertrofia)
const nutritionPlanData = {
  name: "Proyecto Superhéroe (Hipertrofia - 2,500 kcal)",
  targetCalories: 2500,
  meals: [
    {
      time: "06:30",
      type: "activation" as const,
      title: "Elixir de Activación",
      order: 1,
      items: [
        { name: "Agua", amount: "250ml", category: "liquid" as const, detail: "Con 1/2 limón", equivalents: null, order: 1 },
        { name: "Sal Rosada", amount: "1 pizca", category: "supp" as const, detail: "Electrolitos", equivalents: null, order: 2 }
      ]
    },
    {
      time: "06:45",
      type: "breakfast" as const,
      title: "Desayuno Anabólico",
      order: 2,
      swapOption: "Opción B (Dulce): Avena (60-80g) + Whey/Proteína",
      items: [
        { name: "Huevos Enteros", amount: "3 und", category: "protein" as const, detail: null, equivalents: JSON.stringify(["Huevos de Codorniz (9 und)", "Tofu Firme (150g)"]), order: 1 },
        { name: "Claras", amount: "1 und", category: "protein" as const, detail: null, equivalents: JSON.stringify(["Claras líquidas (50ml)"]), order: 2 },
        { name: "Omega 3", amount: "1 cap", category: "supp" as const, detail: "Tomar con grasa", equivalents: null, order: 3 }
      ]
    },
    {
      time: "13:00",
      type: "lunch" as const,
      title: "Almuerzo (Carga Fuerte)",
      order: 3,
      items: [
        { name: "Pollo/Cerdo", amount: "170g - 180g", category: "protein" as const, detail: "Peso Crudo", equivalents: JSON.stringify(["Pescado Blanco (200g)", "Res Magra (170g)", "Pavo (180g)"]), order: 1 },
        { name: "Arroz/Papa", amount: "230g - 250g", category: "carb" as const, detail: "Peso Cocinado", equivalents: JSON.stringify(["Pasta (200g)", "Quinoa (200g)", "Batata (250g)"]), order: 2 },
        { name: "Vegetales", amount: "Libre", category: "veggie" as const, detail: null, equivalents: JSON.stringify(["Brócoli", "Espinaca", "Zanahoria", "Calabacín"]), order: 3 }
      ]
    },
    {
      time: "17:00",
      type: "pre_workout" as const,
      title: "Combustible Pre-Entreno",
      order: 4,
      items: [
        { name: "Yogurt Griego", amount: "200g", category: "protein" as const, detail: null, equivalents: JSON.stringify(["Queso Cottage (200g)", "Skyr (200g)"]), order: 1 },
        { name: "Banano", amount: "1 und", category: "carb" as const, detail: null, equivalents: JSON.stringify(["Manzana (1 und)", "Uvas (150g)"]), order: 2 },
        { name: "Miel", amount: "1 cda", category: "carb" as const, detail: null, equivalents: JSON.stringify(["Mermelada (1 cda)", "Dátiles (2 und)"]), order: 3 }
      ]
    },
    {
      time: "17:45",
      type: "supplements" as const,
      title: "El Shot (Pump)",
      order: 5,
      items: [
        { name: "Creatina", amount: "5g", category: "supp" as const, detail: null, equivalents: null, order: 1 },
        { name: "L-Citrulina", amount: "6g", category: "supp" as const, detail: null, equivalents: null, order: 2 }
      ]
    },
    {
      time: "21:30",
      type: "dinner" as const,
      title: "Cena (Recuperación)",
      order: 6,
      items: [
        { name: "Pollo/Cerdo", amount: "150g", category: "protein" as const, detail: null, equivalents: JSON.stringify(["Pescado (180g)", "Huevos (4 und)"]), order: 1 },
        { name: "Arroz/Papa", amount: "200g", category: "carb" as const, detail: null, equivalents: JSON.stringify(["Pan Integral (100g)", "Pasta (180g)"]), order: 2 },
        { name: "Vegetales", amount: "150g", category: "veggie" as const, detail: "Cocidos", equivalents: JSON.stringify(["Ensalada Verde", "Vegetales al Vapor"]), order: 3 }
      ]
    }
  ]
};

async function seedNutrition() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { mode: "default" });

  // User ID for testing (adjust as needed - this should be your user ID)
  const userId = 1;

  console.log("🥦 Seeding nutrition plan: Proyecto Superhéroe...");

  // Check if plan already exists
  const existingPlans = await db
    .select()
    .from(nutritionPlans)
    .where(eq(nutritionPlans.userId, userId))
    .limit(1);

  if (existingPlans.length > 0) {
    console.log("⚠️ Nutrition plan already exists for this user. Skipping...");
    await connection.end();
    return;
  }

  // Insert the nutrition plan
  await db.insert(nutritionPlans).values({
    userId,
    name: nutritionPlanData.name,
    targetCalories: nutritionPlanData.targetCalories,
    isActive: 1,
  });

  // Get the inserted plan ID
  const planRows = await db
    .select()
    .from(nutritionPlans)
    .where(eq(nutritionPlans.userId, userId))
    .limit(1);

  const planId = planRows[0]?.id;

  if (!planId) {
    console.error("❌ Failed to get plan ID");
    await connection.end();
    return;
  }

  console.log(`   Plan ID: ${planId}`);
  console.log(`   Meals: ${nutritionPlanData.meals.length}`);

  // Insert meals and items
  for (const meal of nutritionPlanData.meals) {
    console.log(`\n🍽️ Inserting meal: ${meal.title} (${meal.time})`);

    await db.insert(nutritionMeals).values({
      planId,
      time: meal.time,
      mealType: meal.type,
      title: meal.title,
      orderIndex: meal.order,
      swapOption: (meal as any).swapOption || null,
    });

    // Get the inserted meal ID
    const mealRows = await db
      .select()
      .from(nutritionMeals)
      .where(eq(nutritionMeals.planId, planId));

    const mealId = mealRows.find(m => m.title === meal.title)?.id;

    if (!mealId) {
      console.error(`❌ Failed to get meal ID for ${meal.title}`);
      continue;
    }

    // Insert items for this meal
    for (const item of meal.items) {
      await db.insert(nutritionItems).values({
        mealId,
        name: item.name,
        amount: item.amount,
        category: item.category,
        detail: item.detail,
        equivalents: item.equivalents,
        orderIndex: item.order,
      });
      console.log(`   ✓ ${item.name} (${item.amount})`);
    }
  }

  console.log("\n✅ Nutrition plan seeded successfully!");

  // Verify the data
  const totalMeals = await db.select().from(nutritionMeals).where(eq(nutritionMeals.planId, planId));
  const totalItems = await db.select().from(nutritionItems);
  console.log(`\n📊 Summary:`);
  console.log(`   Plan: ${nutritionPlanData.name}`);
  console.log(`   Total Meals: ${totalMeals.length}`);
  console.log(`   Total Items: ${totalItems.length}`);

  await connection.end();
}

seedNutrition().catch(console.error);
