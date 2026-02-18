import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NutritionCard, NutritionLegend } from "@/components/NutritionCard";
import { 
  ArrowLeft, 
  Utensils, 
  Flame, 
  Target,
  ChevronDown,
  ChevronUp,
  LogIn
} from "lucide-react";

export default function Nutrition() {
  const { user, isLoading: authLoading } = useAuth() as any;
  const [expandedMeals, setExpandedMeals] = useState<Set<number>>(new Set([1, 2, 3, 4, 5, 6])); // Todas expandidas por defecto

  // Obtener plan de nutrición del usuario
  const { data: nutritionPlan, isLoading, error } = trpc.nutrition.getPlan.useQuery(undefined, {
    enabled: !!user,
    retry: false,
  });

  const toggleMeal = (mealId: number) => {
    setExpandedMeals(prev => {
      const newSet = new Set(prev);
      if (newSet.has(mealId)) {
        newSet.delete(mealId);
      } else {
        newSet.add(mealId);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    if (nutritionPlan?.meals) {
      setExpandedMeals(new Set(nutritionPlan.meals.map(m => m.id)));
    }
  };

  const collapseAll = () => {
    setExpandedMeals(new Set());
  };

  // Estado de carga de autenticación
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 p-4">
        <div className="max-w-2xl mx-auto space-y-4">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  // Usuario no autenticado
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-zinc-800/50 border-zinc-700">
          <CardContent className="pt-6 text-center">
            <Utensils className="w-16 h-16 mx-auto text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Plan de Nutrición
            </h2>
            <p className="text-zinc-400 mb-6">
              Inicia sesión para ver tu plan de nutrición personalizado
            </p>
            <Button 
              onClick={() => window.location.href = getLoginUrl()}
              className="bg-green-600 hover:bg-green-700"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Iniciar Sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-900/80 backdrop-blur-lg border-b border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-green-500" />
                  Mi Nutrición
                </h1>
                <p className="text-xs text-zinc-500">Plan diario de comidas</p>
              </div>
            </div>
            
            {/* Botones expandir/colapsar */}
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={collapseAll}
                className="text-xs"
              >
                <ChevronUp className="w-3 h-3 mr-1" />
                Colapsar
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={expandAll}
                className="text-xs"
              >
                <ChevronDown className="w-3 h-3 mr-1" />
                Expandir
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className="h-32 w-full bg-zinc-800" />
            ))}
          </div>
        )}

        {/* Error de autenticación */}
        {error?.data?.code === 'UNAUTHORIZED' && (
          <Card className="bg-zinc-800/50 border-zinc-700">
            <CardContent className="pt-6 text-center">
              <Utensils className="w-12 h-12 mx-auto text-zinc-600 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Sesión expirada
              </h3>
              <p className="text-zinc-400 mb-4">
                Por favor, inicia sesión para ver tu plan de nutrición.
              </p>
              <Button 
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-green-600 hover:bg-green-700"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Iniciar Sesión
              </Button>
            </CardContent>
          </Card>
        )}

        {/* No Plan Found */}
        {!isLoading && !error && !nutritionPlan && (
          <Card className="bg-zinc-800/50 border-zinc-700">
            <CardContent className="pt-6 text-center">
              <Utensils className="w-12 h-12 mx-auto text-zinc-600 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Sin plan de nutrición
              </h3>
              <p className="text-zinc-400">
                No tienes un plan de nutrición configurado todavía.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Error genérico */}
        {error && error.data?.code !== 'UNAUTHORIZED' && (
          <Card className="bg-red-900/20 border-red-700">
            <CardContent className="pt-6 text-center">
              <Utensils className="w-12 h-12 mx-auto text-red-600 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Error al cargar plan
              </h3>
              <p className="text-zinc-400">
                {error.message || 'Hubo un problema al cargar tu plan de nutrición. Por favor, intenta más tarde.'}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Plan Header */}
        {nutritionPlan && (
          <>
            <Card className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/30">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {nutritionPlan.name}
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">
                      {nutritionPlan.meals.length} comidas programadas
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <Flame className="w-5 h-5 text-orange-500" />
                      <span className="text-2xl font-bold text-white">
                        {nutritionPlan.targetCalories}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">kcal objetivo</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Leyenda del semáforo */}
            <NutritionLegend />

            {/* Lista de comidas */}
            <div className="space-y-4">
              {nutritionPlan.meals.map((meal) => (
                <NutritionCard
                  key={meal.id}
                  meal={meal as any}
                  isExpanded={expandedMeals.has(meal.id)}
                  onToggle={() => toggleMeal(meal.id)}
                />
              ))}
            </div>

            {/* Footer con tips */}
            <Card className="bg-zinc-800/30 border-zinc-700">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-cyan-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-white text-sm">Tips</h4>
                    <ul className="text-xs text-zinc-400 mt-1 space-y-1">
                      <li>• Toca un ingrediente para ver equivalencias</li>
                      <li>• 💧 Recuerda hidratarte en cada comida</li>
                      <li>• Los pesos de proteína son en crudo salvo que se indique</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
