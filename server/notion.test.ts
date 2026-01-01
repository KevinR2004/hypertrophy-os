import { describe, it, expect } from "vitest";

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;

describe("Notion API Integration", () => {
  it("should have NOTION_TOKEN configured", () => {
    expect(NOTION_TOKEN).toBeDefined();
    expect(NOTION_TOKEN).not.toBe("");
    expect(NOTION_TOKEN?.startsWith("ntn_") || NOTION_TOKEN?.startsWith("secret_")).toBe(true);
  });

  it("should have NOTION_DATABASE_ID configured", () => {
    expect(NOTION_DATABASE_ID).toBeDefined();
    expect(NOTION_DATABASE_ID).not.toBe("");
    expect(NOTION_DATABASE_ID?.length).toBe(32);
  });

  it("should successfully connect to Notion API and retrieve database info", async () => {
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

    expect(response.ok).toBe(true);
    
    const data = await response.json();
    expect(data.object).toBe("database");
    expect(data.id).toBeDefined();
    
    // Log database properties for debugging
    console.log("Database title:", data.title?.[0]?.plain_text || "Untitled");
    console.log("Database properties:", Object.keys(data.properties || {}));
  });

  it("should be able to create a test page in the database using syncToNotion", async () => {
    // Import the actual sync function
    const { syncToNotion } = await import("./_core/notion");
    
    const result = await syncToNotion({
      nombre: "TEST - Conexión Hypertrofit",
      gruposMusculares: ["Pectoral", "Hombro"],
      fecha: new Date(),
      kcalReales: 2500,
      cumplido: true,
    });

    console.log("Sync result:", result);
    
    // The sync should succeed
    expect(result.success).toBe(true);
    expect(result.pageId).toBeDefined();
  });
});
