// Script para verificar la estructura de la base de datos de Notion
const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;

async function checkSchema() {
  const response = await fetch(
    `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${NOTION_TOKEN}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();
  
  console.log("=== BASE DE DATOS NOTION ===");
  console.log("Título:", data.title?.[0]?.plain_text || "Sin título");
  console.log("\n=== PROPIEDADES (COLUMNAS) ===\n");
  
  for (const [name, prop] of Object.entries(data.properties || {})) {
    console.log(`📌 "${name}"`);
    console.log(`   Tipo: ${prop.type}`);
    if (prop.type === "select" && prop.select?.options) {
      console.log(`   Opciones: ${prop.select.options.map(o => o.name).join(", ")}`);
    }
    console.log("");
  }
}

checkSchema().catch(console.error);
