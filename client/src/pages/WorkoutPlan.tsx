import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Dumbbell, TrendingUp, Calendar, Utensils, Apple, ChevronDown, ArrowLeft, Clock, Zap } from "lucide-react";
import { useState, useEffect } from "react";

// Paleta de colores neón para cada día
const dayColors = [
  { bg: "from-lime-900/30 to-lime-800/30", border: "border-lime-500", text: "text-lime-400", badge: "from-lime-500 to-lime-600", glow: "shadow-[0_0_20px_rgba(132,204,22,0.3)]" },
  { bg: "from-pink-900/30 to-pink-800/30", border: "border-pink-500", text: "text-pink-400", badge: "from-pink-500 to-pink-600", glow: "shadow-[0_0_20px_rgba(255,0,110,0.3)]" },
  { bg: "from-cyan-900/30 to-cyan-800/30", border: "border-cyan-500", text: "text-cyan-400", badge: "from-cyan-500 to-cyan-600", glow: "shadow-[0_0_20px_rgba(0,217,255,0.3)]" },
  { bg: "from-purple-900/30 to-purple-800/30", border: "border-purple-500", text: "text-purple-400", badge: "from-purple-500 to-purple-600", glow: "shadow-[0_0_20px_rgba(179,0,255,0.3)]" },
  { bg: "from-yellow-900/30 to-yellow-800/30", border: "border-yellow-500", text: "text-yellow-400", badge: "from-yellow-500 to-yellow-600", glow: "shadow-[0_0_20px_rgba(255,255,0,0.3)]" },
  { bg: "from-orange-900/30 to-orange-800/30", border: "border-orange-500", text: "text-orange-400", badge: "from-orange-500 to-orange-600", glow: "shadow-[0_0_20px_rgba(255,136,0,0.3)]" },
  { bg: "from-emerald-900/30 to-emerald-800/30", border: "border-emerald-500", text: "text-emerald-400", badge: "from-emerald-500 to-emerald-600", glow: "shadow-[0_0_20px_rgba(16,185,129,0.3)]" },
];

const ROUTINE_MODE_KEY = "selectedRoutineMode";

type RoutineMode = "complete" | "1hora" | null;

export default function WorkoutPlan() {
  const { data: customDays, isLoading: customLoading } = trpc.workout.getCustomDays.useQuery();
  const { data: standardDays, isLoading: standardLoading } = trpc.workout.getDays.useQuery();
  const [expandedDay, setExpandedDay] = useState<number | null>(0);
  const [routineMode, setRoutineMode] = useState<RoutineMode>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Restaurar selección de localStorage
  useEffect(() => {
    const saved = localStorage.getItem(ROUTINE_MODE_KEY);
    if (saved === "complete" || saved === "1hora") {
      setRoutineMode(saved);
    }
  }, []);

  const handleSelectRoutine = (mode: "complete" | "1hora") => {
    setIsTransitioning(true);
    setTimeout(() => {
      setRoutineMode(mode);
      localStorage.setItem(ROUTINE_MODE_KEY, mode);
      setExpandedDay(0);
      setIsTransitioning(false);
    }, 300);
  };

  const handleChangeRoutine = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setRoutineMode(null);
      localStorage.removeItem(ROUTINE_MODE_KEY);
      setIsTransitioning(false);
    }, 300);
  };

  const isLoading = customLoading || standardLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-12 h-12 animate-pulse mx-auto mb-4 text-lime-400" />
          <p className="text-slate-300">Cargando tu rutina personalizada...</p>
        </div>
      </div>
    );
  }

  // Determinar qué datos mostrar según el modo
  const activeDays = routineMode === "complete" ? customDays : standardDays;
  const routineTitle = routineMode === "complete"
    ? "Estética Iron Man y Fuerza Olímpica - 6 Días"
    : "Rutina 1 Hora - V-Taper + Planche & Front Lever - 7 Días";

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
                {routineMode && (
                  <p className="text-sm text-slate-400">{routineTitle}</p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/progress">
                <Button variant="outline" className="gap-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500/10">
                  <TrendingUp className="w-4 h-4" />
                  <span className="hidden sm:inline">Mi Progreso</span>
                </Button>
              </Link>
              <Link href="/supplements">
                <Button variant="outline" className="gap-2 border-pink-500 text-pink-400 hover:bg-pink-500/10">
                  <Utensils className="w-4 h-4" />
                  <span className="hidden sm:inline">Suplementos</span>
                </Button>
              </Link>
              <Link href="/nutricion">
                <Button variant="outline" className="gap-2 border-green-500 text-green-400 hover:bg-green-500/10">
                  <Apple className="w-4 h-4" />
                  <span className="hidden sm:inline">Nutrición</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className={`transition-all duration-300 ${isTransitioning ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}>

          {/* ============ PANTALLA DE SELECCIÓN ============ */}
          {!routineMode && (
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-white font-space-grotesk mb-3">
                  Elige tu Rutina
                </h2>
                <p className="text-slate-400 text-lg">
                  Selecciona el plan de entrenamiento para hoy
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Tarjeta Rutina Completa */}
                <button
                  onClick={() => handleSelectRoutine("complete")}
                  className="group relative overflow-hidden rounded-2xl border-2 border-lime-500/50 bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-left transition-all duration-300 hover:border-lime-400 hover:shadow-[0_0_40px_rgba(132,204,22,0.3)] hover:scale-[1.02]"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-lime-500/10 to-transparent rounded-bl-full" />
                  <div className="relative">
                    <div className="bg-gradient-to-br from-lime-500 to-cyan-500 p-4 rounded-xl w-fit mb-5 shadow-lg shadow-lime-500/30 group-hover:shadow-lime-500/50 transition-shadow">
                      <Zap className="w-8 h-8 text-slate-950" />
                    </div>
                    <h3 className="text-2xl font-bold text-lime-400 font-space-grotesk mb-2">
                      Rutina Completa
                    </h3>
                    <p className="text-slate-400 mb-4">
                      Estética Iron Man y Fuerza Olímpica
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs bg-lime-500/20 text-lime-300 px-3 py-1 rounded-full border border-lime-500/30">
                        6 días
                      </span>
                      <span className="text-xs bg-lime-500/20 text-lime-300 px-3 py-1 rounded-full border border-lime-500/30">
                        60-90 min
                      </span>
                      <span className="text-xs bg-lime-500/20 text-lime-300 px-3 py-1 rounded-full border border-lime-500/30">
                        42 ejercicios
                      </span>
                    </div>
                  </div>
                </button>

                {/* Tarjeta Rutina 1 Hora */}
                <button
                  onClick={() => handleSelectRoutine("1hora")}
                  className="group relative overflow-hidden rounded-2xl border-2 border-cyan-500/50 bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-left transition-all duration-300 hover:border-cyan-400 hover:shadow-[0_0_40px_rgba(0,217,255,0.3)] hover:scale-[1.02]"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-bl-full" />
                  <div className="relative">
                    <div className="bg-gradient-to-br from-cyan-500 to-purple-500 p-4 rounded-xl w-fit mb-5 shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50 transition-shadow">
                      <Clock className="w-8 h-8 text-slate-950" />
                    </div>
                    <h3 className="text-2xl font-bold text-cyan-400 font-space-grotesk mb-2">
                      Rutina 1 Hora
                    </h3>
                    <p className="text-slate-400 mb-4">
                      V-Taper + Planche & Front Lever
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30">
                        7 días
                      </span>
                      <span className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30">
                        50-60 min
                      </span>
                      <span className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30">
                        44 ejercicios
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* ============ VISTA DE RUTINA SELECCIONADA ============ */}
          {routineMode && (
            <>
              {/* Botón de cambiar rutina */}
              <button
                onClick={handleChangeRoutine}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm">Cambiar de rutina</span>
              </button>

              {/* Acordeón de Días */}
              {activeDays && activeDays.length > 0 && (
                <div className="space-y-3">
                  {activeDays.map((day, index) => {
                    const colors = dayColors[index % dayColors.length];
                    const isExpanded = expandedDay === index;

                    // Normalizar estructura (customDays tiene exercises anidados, standardDays no)
                    const dayExercises = "exercises" in day ? (day as any).exercises : [];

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
                            <DayExercises
                              dayId={day.id}
                              exercises={dayExercises}
                              colors={colors}
                              routineMode={routineMode}
                            />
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
                      {routineMode === "complete"
                        ? "Estética Iron Man (V-Taper) + Fuerza Olímpica (Planche, Front Lever) con Protocolo de Tendones y Frecuencia Ondulante."
                        : "V-Taper + Progresión de Planche & Front Lever en sesiones de 1 hora. Ideal para épocas de estudios intensivos."
                      }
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
                      {routineMode === "complete"
                        ? "6 días por semana (Empuje-Jalón-Cuádriceps-VTaper-Femorales-Brazos) con Domingo de descanso."
                        : "7 días por semana (Empuje A-Jalón A-Piernas A-Empuje B-Jalón B-Piernas B-Recuperación)."
                      }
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
                      {routineMode === "complete"
                        ? "60-90 minutos por sesión utilizando superseries y descansos optimizados."
                        : "50-60 minutos por sesión. Diseñada para mantener progreso con tiempo limitado."
                      }
                    </p>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// Componente reutilizable para ejercicios de un día
function DayExercises({
  dayId,
  exercises: initialExercises,
  colors,
  routineMode,
}: {
  dayId: number;
  exercises: any[];
  colors: any;
  routineMode: "complete" | "1hora";
}) {
  // Para rutina estándar (1hora), cargar ejercicios desde el endpoint
  const { data: standardExercises } = trpc.workout.getExercises.useQuery(
    { dayId },
    { enabled: routineMode === "1hora" && initialExercises.length === 0 }
  );

  const exerciseList = routineMode === "complete" ? initialExercises : (standardExercises || initialExercises);

  return (
    <>
      <div className="space-y-3">
        {exerciseList && exerciseList.length > 0 ? (
          exerciseList.map((exercise: any, exIndex: number) => (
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
              {exercise.notes && (
                <p className="text-xs text-slate-400 mb-2">{exercise.notes}</p>
              )}
              <div className="flex gap-2 text-xs text-slate-500">
                <span>RIR: {exercise.rir}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-slate-400">Cargando ejercicios...</p>
        )}
      </div>

      {/* Botón de Acción - CTA */}
      <Link href={`/workout/${dayId}`}>
        <Button
          className={`w-full bg-gradient-to-r ${colors.badge} text-slate-950 font-bold hover:opacity-90 transition-opacity shadow-lg mt-4`}
        >
          ¿Empezar entrenamiento?
        </Button>
      </Link>
    </>
  );
}
