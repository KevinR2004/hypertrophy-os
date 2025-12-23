import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { deleteProgressLog, getUserProgressLogs, createProgressLog } from "./db";

describe("Progress Delete - Security & Functionality", () => {
  const testUserId = 999;
  const otherUserId = 888;
  let createdLogId: number;

  beforeAll(async () => {
    // Crear un registro de prueba
    const result = await createProgressLog({
      userId: testUserId,
      weight: "75",
      waist: undefined,
      chest: undefined,
      arms: undefined,
      legs: undefined,
      notes: "Test log for deletion",
      frontPhoto: undefined,
      backPhoto: undefined,
      sidePhoto: undefined,
      date: new Date(),
    });
    
    // Manejar diferentes tipos de retorno
    if (typeof result === 'object' && result !== null && 'id' in result) {
      createdLogId = (result as any).id;
    } else if (typeof result === 'number') {
      createdLogId = result;
    } else {
      createdLogId = Number(result);
    }
  });

  it("should delete a progress log successfully", async () => {
    // Verificar que existe antes de borrar
    const logsBefore = await getUserProgressLogs(testUserId, 10, 0);
    const count = Array.isArray(logsBefore) ? logsBefore.length : logsBefore.items.length;
    expect(count).toBeGreaterThan(0);

    // Borrar el registro
    await deleteProgressLog(createdLogId, testUserId);

    // Verificar que fue borrado
    const logsAfter = await getUserProgressLogs(testUserId, 10, 0);
    const items = Array.isArray(logsAfter) ? logsAfter : logsAfter.items;
    const stillExists = items.some((log: any) => log.id === createdLogId);
    expect(stillExists).toBe(false);
  });

  it("should NOT delete if userId doesn't match (security)", async () => {
    // Primero recreamos un log para probar
    const result = await createProgressLog({
      userId: testUserId,
      weight: "80",
      waist: undefined,
      chest: undefined,
      arms: undefined,
      legs: undefined,
      notes: "Test log for security",
      frontPhoto: undefined,
      backPhoto: undefined,
      sidePhoto: undefined,
      date: new Date(),
    });

    let tempLogId: number;
    if (typeof result === 'object' && result !== null && 'id' in result) {
      tempLogId = (result as any).id;
    } else if (typeof result === 'number') {
      tempLogId = result;
    } else {
      tempLogId = Number(result);
    }

    // Intentar borrar con userId diferente
    await deleteProgressLog(tempLogId, otherUserId);

    // El registro debería seguir existiendo
    const logs = await getUserProgressLogs(testUserId, 10, 0);
    const items = Array.isArray(logs) ? logs : logs.items;
    const stillExists = items.some((log: any) => log.id === tempLogId);
    expect(stillExists).toBe(true);
    
    // Limpieza
    await deleteProgressLog(tempLogId, testUserId);
  });

  afterAll(async () => {
    // Limpiar cualquier residuo
    try {
      await deleteProgressLog(createdLogId, testUserId);
    } catch (e) {
      // Ignorar errores en limpieza
    }
  });
});
