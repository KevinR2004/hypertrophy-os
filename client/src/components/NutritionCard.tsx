import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  Zap, 
  Egg, 
  UtensilsCrossed, 
  Dumbbell, 
  FlaskConical, 
  Moon,
  Droplets,
  ChevronDown,
  ChevronUp,
  RefreshCw
} from "lucide-react";

// Tipos para los datos de nutrición
interface NutritionItem {
  id: number;
  name: string;
  amount: string;
  category: "protein" | "carb" | "veggie" | "fat" | "supp" | "liquid" | null;
  detail: string | null;
  equivalents: string[] | null;
}

interface NutritionMeal {
  id: number;
  time: string;
  mealType: "activation" | "breakfast" | "lunch" | "pre_workout" | "supplements" | "dinner" | "snack";
  title: string;
  swapOption: string | null;
  items: NutritionItem[];
}

interface NutritionCardProps {
  meal: NutritionMeal;
  isExpanded?: boolean;
  onToggle?: () => void;
}

// Iconos por tipo de comida
const mealIcons: Record<string, React.ReactNode> = {
  activation: <Zap className="w-5 h-5" />,
  breakfast: <Egg className="w-5 h-5" />,
  lunch: <UtensilsCrossed className="w-5 h-5" />,
  pre_workout: <Dumbbell className="w-5 h-5" />,
  supplements: <FlaskConical className="w-5 h-5" />,
  dinner: <Moon className="w-5 h-5" />,
  snack: <UtensilsCrossed className="w-5 h-5" />,
};

// Colores por tipo de comida (fondo del header)
const mealColors: Record<string, string> = {
  activation: "from-yellow-500/20 to-orange-500/20 border-yellow-500/30",
  breakfast: "from-amber-500/20 to-yellow-500/20 border-amber-500/30",
  lunch: "from-green-500/20 to-emerald-500/20 border-green-500/30",
  pre_workout: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30",
  supplements: "from-purple-500/20 to-pink-500/20 border-purple-500/30",
  dinner: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30",
  snack: "from-teal-500/20 to-cyan-500/20 border-teal-500/30",
};

// Colores de borde por categoría de ingrediente (Semáforo)
const categoryColors: Record<string, { border: string; bg: string; text: string }> = {
  protein: { border: "border-l-red-500", bg: "bg-red-500/10", text: "text-red-400" },
  carb: { border: "border-l-blue-500", bg: "bg-blue-500/10", text: "text-blue-400" },
  veggie: { border: "border-l-green-500", bg: "bg-green-500/10", text: "text-green-400" },
  fat: { border: "border-l-yellow-500", bg: "bg-yellow-500/10", text: "text-yellow-400" },
  supp: { border: "border-l-purple-500", bg: "bg-purple-500/10", text: "text-purple-400" },
  liquid: { border: "border-l-cyan-500", bg: "bg-cyan-500/10", text: "text-cyan-400" },
};

// Emojis por categoría
const categoryEmojis: Record<string, string> = {
  protein: "🍗",
  carb: "🍚",
  veggie: "🥦",
  fat: "🥑",
  supp: "💊",
  liquid: "💧",
};

export function NutritionCard({ meal, isExpanded = true, onToggle }: NutritionCardProps) {
  const [showSwapOption, setShowSwapOption] = useState(false);

  const mealColor = mealColors[meal.mealType] || mealColors.snack;
  const MealIcon = mealIcons[meal.mealType] || mealIcons.snack;

  return (
    <Card className={`bg-gradient-to-br ${mealColor} border backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:shadow-black/20`}>
      <CardHeader 
        className="pb-2 cursor-pointer select-none"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Icono de comida */}
            <div className="p-2 rounded-lg bg-white/10">
              {MealIcon}
            </div>
            
            {/* Título y hora */}
            <div>
              <CardTitle className="text-lg font-bold text-white">
                {meal.title}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs font-mono">
                  {meal.time}
                </Badge>
                {/* Icono de hidratación */}
                <Droplets className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
          </div>
          
          {/* Botón expandir/colapsar */}
          <div className="text-zinc-400">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-2">
          {/* Lista de ingredientes */}
          <div className="space-y-2">
            {meal.items.map((item) => (
              <NutritionItemRow key={item.id} item={item} />
            ))}
          </div>

          {/* Opción alternativa (Swap Option) */}
          {meal.swapOption && (
            <div className="mt-4 pt-3 border-t border-white/10">
              <button
                onClick={() => setShowSwapOption(!showSwapOption)}
                className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Ver alternativa</span>
              </button>
              {showSwapOption && (
                <p className="mt-2 text-sm text-zinc-300 bg-white/5 p-2 rounded-lg">
                  {meal.swapOption}
                </p>
              )}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

// Componente para cada ingrediente
function NutritionItemRow({ item }: { item: NutritionItem }) {
  const colors = categoryColors[item.category || "protein"];
  const emoji = categoryEmojis[item.category || "protein"];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div 
            className={`flex items-center justify-between p-2 rounded-lg border-l-4 ${colors.border} ${colors.bg} cursor-pointer hover:bg-white/10 transition-colors`}
          >
            {/* Ingrediente + Cantidad (Regla de Fusión) */}
            <div className="flex items-center gap-2">
              <span className="text-lg">{emoji}</span>
              <span className="font-medium text-white">{item.name}</span>
              <span className={`font-bold ${colors.text}`}>{item.amount}</span>
            </div>
            
            {/* Detalle si existe */}
            {item.detail && (
              <span className="text-xs text-zinc-400 italic">
                {item.detail}
              </span>
            )}
          </div>
        </TooltipTrigger>
        
        {/* Tooltip con equivalencias */}
        {item.equivalents && item.equivalents.length > 0 && (
          <TooltipContent side="top" className="bg-zinc-800 border-zinc-700">
            <div className="text-sm">
              <p className="font-semibold text-white mb-1">Equivalencias:</p>
              <ul className="space-y-1">
                {item.equivalents.map((eq, idx) => (
                  <li key={idx} className="text-zinc-300">
                    • {eq}
                  </li>
                ))}
              </ul>
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}

// Componente para mostrar la leyenda del semáforo
export function NutritionLegend() {
  return (
    <div className="flex flex-wrap gap-3 p-3 bg-zinc-800/50 rounded-lg">
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <span className="text-xs text-zinc-400">Proteínas</span>
      </div>
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-full bg-blue-500" />
        <span className="text-xs text-zinc-400">Carbohidratos</span>
      </div>
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="text-xs text-zinc-400">Vegetales</span>
      </div>
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-full bg-purple-500" />
        <span className="text-xs text-zinc-400">Suplementos</span>
      </div>
    </div>
  );
}

export default NutritionCard;
