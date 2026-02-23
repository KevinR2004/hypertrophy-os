import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Dumbbell, TrendingUp, Calendar, Utensils, UtensilsCrossed, Star, ChevronDown, Apple } from "lucide-react";
import { useState } from "react";

// Paleta de colores neón para cada día
const dayColors = [
  { bg: "from-lime-900/30 to-lime-800/30", border: "border-lime-500", text: "text-lime-400", badge: "from-lime-500 to-lime-600", glow: "shadow-[0_0_20px_rgba(132,204,22,0.3)]" }, // Día 1: Empuje
  { bg: "from-pink-900/30 to-pink-800/30", border: "border-pink-500", text: "text-pink-400", badge: "from-pink-500 to-pink-600", glow: "shadow-[0_0_20px_rgba(255,0,110,0.3)]" }, // Día 2: Jalón
  { bg: "from-cyan-900/30 to-cyan-800/30", border: "border-cyan-500", text: "text-cyan-400", badge: "from-cyan-500 to-cyan-600", glow: "shadow-[0_0_20px_rgba(0,217,255,0.3)]" }, // Día 3: Cuádriceps
  { bg: "from-purple-900/30 to-purple-800/30", border: "border-purple-500", text: "text-purple-400", badge: "from-purple-500 to-purple-600", glow: "shadow-[0_0_20px_rgba(179,0,255,0.3)]" }, // Día 4: V-Taper
  { bg: "from-yellow-900/30 to-yellow-800/30", border: "border-yellow-500", text: "text-yellow-400", badge: "from-yellow-500 to-yellow-600", glow: "shadow-[0_0_20px_rgba(255,255,0,0.3)]" }, // Día 5: Femorales
  { bg: "from-orange-900/30 to-orange-800/30", border: "border-orange-500", text: "text-orange-400", badge: "from-orange-500 to-orange-600", glow: "shadow-[0_0_20px_rgba(255,136,0,0.3)]" }, // Día 6: Brazos/Flex
];

export default function WorkoutPlan() {
  const { data: customDays, isLoading: customLoading } = trpc.workout.getCustomDays.useQuery();
  const [expandedDay, setExpandedDay] = useState<number | null>(0); // Expandir primer día por defecto

  if (customLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-12 h-12 animate-pulse mx-auto mb-4 text-lime-400" />
          <p className="text-slate-300">Cargando tu rutina personalizada...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-lime-500 to-cyan-500 p-3 rounded-xl shadow-lg shadow-lime-500/50">
                <Dumbbell className="w-6 h-6 text-slate-950" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-lime-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent font-space-grotesk">
                  Mi Rutina Personalizada
                </h1>
                <p className="text-sm text-slate-400">Estética Iron Man y Fuerza Olímpica - 6 Días</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/progress">
                <Button variant="outline" className="gap-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500/10">
                  <TrendingUp className="w-4 h-4" />
                  Mi Progreso
                </Button>
              </Link>
              <Link href="/supplements">
                <Button variant="outline" className="gap-2 border-pink-500 text-pink-400 hover:bg-pink-500/10">
                  <Utensils className="w-4 h-4" />
                  Suplementos
                </Button>
              </Link>
              <Link href="/nutricion">
                <Button variant="outline" className="gap-2 border-green-500 text-green-400 hover:bg-green-500/10">
                  <Apple className="w-4 h-4" />
                  Nutrición
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Acordeón de Rutina Personalizada */}
        {customDays && customDays.length > 0 && (
          <div className="space-y-3">
            {customDays.map((day, index) => {
              const colors = dayColors[index % dayColors.length];
              const isExpanded = expandedDay === index;

              return (
                <div
                  key={day.id}
                  className={`border-2 ${colors.border} rounded-lg overflow-hidden transition-all duration-300 ${colors.glow}`}
                >
                  {/* Header del Acordeón */}
                  <button
                    onClick={() => setExpandedDay(isExpanded ? null : index)}
                    className={`w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r ${colors.bg} hover:opacity-80 transition-opacity`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`bg-gradient-to-br ${colors.badge} text-slate-950 w-14 h-14 rounded-lg flex items-center justify-center font-bold text-xl font-space-grotesk shadow-lg`}>
                        {day.dayNumber}
                      </div>
                      <div className="text-left">
                        <h3 className={`text-xl font-bold ${colors.text} font-space-grotesk`}>
                          {day.dayName}
                        </h3>
                        <p className="text-slate-400 text-sm">{day.focus}</p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-6 h-6 ${colors.text} transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                    />
                  </button>

                  {/* Contenido del Acordeón */}
                  {isExpanded && (
                    <div className="bg-slate-900/50 border-t-2 border-slate-700 p-6 space-y-4">
                      {/* Ejercicios */}
                      <div className="space-y-3">
                        {day.exercises && day.exercises.length > 0 ? (
                          day.exercises.map((exercise, exIndex) => (
                            <div
                              key={exercise.id}
                              className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <p className={`font-bold ${colors.text} text-sm`}>
                                    {exIndex + 1}. {exercise.name}
                                  </p>
                                  {exercise.isSuperset === 1 && (
                                    <p className="text-xs text-pink-400 font-semibold mt-1">⚡ SUPERSET</p>
                                  )}
                                </div>
                                <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded">
                                  {exercise.sets}x{exercise.reps}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 mb-2">{exercise.notes}</p>
                              <div className="flex gap-2 text-xs text-slate-500">
                                <span>RIR: {exercise.rir}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-400">No hay ejercicios registrados</p>
                        )}
                      </div>

                      {/* Botón de Acción */}
                      <Link href={`/workout/${day.id}`}>
                        <Button
                          className={`w-full bg-gradient-to-r ${colors.badge} text-slate-950 font-bold hover:opacity-90 transition-opacity shadow-lg`}
                        >
                          Comenzar Entrenamiento
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Info Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Card className="bg-gradient-to-br from-lime-900/20 to-lime-800/20 border-lime-500 shadow-lg shadow-lime-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-lime-400">
                <Dumbbell className="w-5 h-5" />
                Objetivo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-300">
                Estética Iron Man (V-Taper) + Fuerza Olímpica (Planche, Front Lever) con Protocolo de Tendones y Frecuencia Ondulante.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-cyan-900/20 to-cyan-800/20 border-cyan-500 shadow-lg shadow-cyan-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-cyan-400">
                <TrendingUp className="w-5 h-5" />
                Frecuencia
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-300">
                6 días por semana (Empuje-Jalón-Cuádriceps-VTaper-Femorales-Brazos) con Domingo de descanso.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-pink-900/20 to-pink-800/20 border-pink-500 shadow-lg shadow-pink-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-pink-400">
                <Calendar className="w-5 h-5" />
                Duración
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-300">
                60-90 minutos por sesión utilizando superseries y descansos optimizados.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
