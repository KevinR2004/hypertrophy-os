/**
 * Notion API Integration
 * Sincroniza entrenamientos de Hypertrofit con la base de datos "Historial Hypertrofit" en Notion
 */

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;

const NOTION_API_URL = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";

interface NotionSyncData {
  /** Nombre del entrenamiento (ej: "Push (Pectoral y HSPU)") */
  nombre: string;
  /** Grupos musculares trabajados (ej: ["Pectoral", "Hombro", "Tríceps"]) */
  gruposMusculares: string[];
  /** Fecha del entrenamiento */
  fecha: Date;
  /** Calorías reales del día (opcional) */
  kcalReales?: number;
  /** Si el entrenamiento fue completado */
  cumplido: boolean;
}

interface NotionResponse {
  success: boolean;
  pageId?: string;
  error?: string;
}

/**
 * Sincroniza una sesión de entrenamiento con Notion
 */
export async function syncToNotion(data: NotionSyncData): Promise<NotionResponse> {
  if (!NOTION_TOKEN || !NOTION_DATABASE_ID) {
    return {
      success: false,
      error: "Notion credentials not configured",
    };
  }

  try {
    // Construir las propiedades según el esquema de la BD
    const properties: Record<string, unknown> = {
      // Título (Entrenamiento / Registro)
      "Entrenamiento / Registro": {
        title: [
          {
            text: {
              content: data.nombre,
            },
          },
        ],
      },
      // Multi-select (Grupo muscular)
      "Grupo muscular": {
        multi_select: data.gruposMusculares.map((grupo) => ({
          name: grupo,
        })),
      },
      // Date (Fecha)
      "Fecha": {
        date: {
          start: data.fecha.toISOString().split("T")[0], // YYYY-MM-DD
        },
      },
      // Checkbox (✅ Cumplido)
      "✅ Cumplido": {
        checkbox: data.cumplido,
      },
    };

    // Agregar Kcal Reales solo si se proporciona
    if (data.kcalReales !== undefined && data.kcalReales > 0) {
      properties["Kcal Reales"] = {
        number: data.kcalReales,
      };
    }

    const response = await fetch(`${NOTION_API_URL}/pages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${NOTION_TOKEN}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parent: { database_id: NOTION_DATABASE_ID },
        properties,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Notion API Error:", errorData);
      return {
        success: false,
        error: errorData.message || "Error al sincronizar con Notion",
      };
    }

    const result = await response.json();
    return {
      success: true,
      pageId: result.id,
    };
  } catch (error) {
    console.error("Notion sync error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

/**
 * Verifica la conexión con Notion
 */
export async function checkNotionConnection(): Promise<boolean> {
  if (!NOTION_TOKEN || !NOTION_DATABASE_ID) {
    return false;
  }

  try {
    const response = await fetch(
      `${NOTION_API_URL}/databases/${NOTION_DATABASE_ID}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${NOTION_TOKEN}`,
          "Notion-Version": NOTION_VERSION,
        },
      }
    );

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Mapea el enfoque muscular del día a grupos musculares para Notion
 */
export function mapFocusToMuscleGroups(focus: string): string[] {
  // Mapeo basado en los datos de tu rutina
  const focusMap: Record<string, string[]> = {
    "Pectoral, Hombro, Tríceps": ["Pectoral", "Hombro", "Tríceps"],
    "Espalda, Bíceps, Trapecio": ["Espalda", "Bíceps", "Trapecio"],
    "Cuádriceps, Femorales, Gemelos": ["Cuádriceps", "Femorales", "Gemelos"],
    "Pectoral, Espalda, Hombro, Brazos": ["Pectoral", "Espalda", "Hombro", "Brazos"],
    "Femorales, Cuádriceps, Glúteos": ["Femorales", "Cuádriceps", "Glúteos"],
  };

  // Si hay un mapeo exacto, usarlo
  if (focusMap[focus]) {
    return focusMap[focus];
  }

  // Si no, dividir por comas y limpiar
  return focus.split(",").map((s) => s.trim()).filter(Boolean);
}
