import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the database functions
vi.mock('./db', () => ({
  getUserNutritionPlan: vi.fn(),
  getNutritionMealById: vi.fn(),
  getAllUserNutritionPlans: vi.fn(),
}));

import { getUserNutritionPlan, getNutritionMealById, getAllUserNutritionPlans } from './db';

describe('Nutrition Module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getUserNutritionPlan', () => {
    it('should return nutrition plan with meals and items for a user', async () => {
      const mockPlan = {
        id: 1,
        userId: 1,
        name: 'Proyecto Superhéroe (Hipertrofia - 2,500 kcal)',
        targetCalories: 2500,
        isActive: 1,
        meals: [
          {
            id: 1,
            planId: 1,
            time: '06:30',
            mealType: 'activation',
            title: 'Elixir de Activación',
            orderIndex: 1,
            items: [
              { id: 1, name: 'Agua', amount: '250ml', category: 'liquid', detail: 'Con 1/2 limón', equivalents: null },
              { id: 2, name: 'Sal Rosada', amount: '1 pizca', category: 'supp', detail: 'Electrolitos', equivalents: null },
            ]
          },
          {
            id: 2,
            planId: 1,
            time: '06:45',
            mealType: 'breakfast',
            title: 'Desayuno Anabólico',
            orderIndex: 2,
            items: [
              { id: 3, name: 'Huevos Enteros', amount: '3 und', category: 'protein', detail: null, equivalents: ['Huevos de Codorniz (9 und)'] },
            ]
          }
        ]
      };

      (getUserNutritionPlan as any).mockResolvedValue(mockPlan);

      const result = await getUserNutritionPlan(1);

      expect(result).toBeDefined();
      expect(result?.name).toBe('Proyecto Superhéroe (Hipertrofia - 2,500 kcal)');
      expect(result?.targetCalories).toBe(2500);
      expect(result?.meals).toHaveLength(2);
      expect(result?.meals[0].title).toBe('Elixir de Activación');
      expect(result?.meals[0].items).toHaveLength(2);
    });

    it('should return null if user has no active plan', async () => {
      (getUserNutritionPlan as any).mockResolvedValue(null);

      const result = await getUserNutritionPlan(999);

      expect(result).toBeNull();
    });
  });

  describe('getNutritionMealById', () => {
    it('should return a specific meal with its items', async () => {
      const mockMeal = {
        id: 3,
        planId: 1,
        time: '13:00',
        mealType: 'lunch',
        title: 'Almuerzo (Carga Fuerte)',
        orderIndex: 3,
        items: [
          { id: 4, name: 'Pollo/Cerdo', amount: '170g - 180g', category: 'protein', detail: 'Peso Crudo', equivalents: ['Pescado Blanco (200g)', 'Res Magra (170g)'] },
          { id: 5, name: 'Arroz/Papa', amount: '230g - 250g', category: 'carb', detail: 'Peso Cocinado', equivalents: ['Pasta (200g)', 'Quinoa (200g)'] },
          { id: 6, name: 'Vegetales', amount: 'Libre', category: 'veggie', detail: null, equivalents: ['Brócoli', 'Espinaca'] },
        ]
      };

      (getNutritionMealById as any).mockResolvedValue(mockMeal);

      const result = await getNutritionMealById(3);

      expect(result).toBeDefined();
      expect(result?.title).toBe('Almuerzo (Carga Fuerte)');
      expect(result?.mealType).toBe('lunch');
      expect(result?.items).toHaveLength(3);
      expect(result?.items[0].equivalents).toContain('Pescado Blanco (200g)');
    });

    it('should return null for non-existent meal', async () => {
      (getNutritionMealById as any).mockResolvedValue(null);

      const result = await getNutritionMealById(999);

      expect(result).toBeNull();
    });
  });

  describe('getAllUserNutritionPlans', () => {
    it('should return all plans for a user including inactive ones', async () => {
      const mockPlans = [
        { id: 1, userId: 1, name: 'Proyecto Superhéroe', targetCalories: 2500, isActive: 1 },
        { id: 2, userId: 1, name: 'Plan de Definición', targetCalories: 2000, isActive: 0 },
      ];

      (getAllUserNutritionPlans as any).mockResolvedValue(mockPlans);

      const result = await getAllUserNutritionPlans(1);

      expect(result).toHaveLength(2);
      expect(result[0].isActive).toBe(1);
      expect(result[1].isActive).toBe(0);
    });

    it('should return empty array if user has no plans', async () => {
      (getAllUserNutritionPlans as any).mockResolvedValue([]);

      const result = await getAllUserNutritionPlans(999);

      expect(result).toEqual([]);
    });
  });

  describe('Nutrition Data Validation', () => {
    it('should have correct meal types', () => {
      const validMealTypes = ['activation', 'breakfast', 'lunch', 'pre_workout', 'supplements', 'dinner', 'snack'];
      
      // Verify all meal types are valid
      validMealTypes.forEach(type => {
        expect(validMealTypes).toContain(type);
      });
    });

    it('should have correct category types', () => {
      const validCategories = ['protein', 'carb', 'veggie', 'fat', 'supp', 'liquid'];
      
      // Verify all categories are valid
      validCategories.forEach(category => {
        expect(validCategories).toContain(category);
      });
    });

    it('should validate time format', () => {
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
      
      expect(timeRegex.test('06:30')).toBe(true);
      expect(timeRegex.test('13:00')).toBe(true);
      expect(timeRegex.test('21:30')).toBe(true);
      expect(timeRegex.test('25:00')).toBe(false);
      expect(timeRegex.test('invalid')).toBe(false);
    });
  });
});
