import { useState, useMemo } from "react";
import { trpc } from "../lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowLeft, Play, Save, Zap, Shuffle } from "lucide-react";
import { useLocation } from "wouter";
import { SetCompletionCelebration } from "./SetCompletionCelebration";

interface ExerciseSet {
  exerciseId: number;
  exerciseName: string;
  setNumber: number;
  weight: number;
  reps: number;
  rpe?: number;
  previousWeight?: number;
  previousReps?: number;
}

interface ExerciseAlternative {
  exerciseId: number;
  alternativeName: string;
  isUsingAlternative: boolean;
}

export function WorkoutTracker() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [selectedDayId, setSelectedDayId] = useState<number | null>(null);
  const [sessionNotes, setSessionNotes] = useState("");
  const [startTime] = useState(new Date());
  const [sets, setSets] = useState<ExerciseSet[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationData, setCelebrationData] = useState<{
    weight: number;
    reps: number;
    previousWeight?: number;
  }>({ weight: 0, reps: 0 });
  const [usingAlternatives, setUsingAlternatives] = useState<Record<number, boolean>>({});

  // Obtener días de entrenamiento
  const { data: workoutDays } = trpc.workout.getDays.useQuery();

  // Obtener ejercicios del día seleccionado
  const { data: exercises } = trpc.workout.getExercises.useQuery(
    { dayId: selectedDayId! },
    { enabled: !!selectedDayId }
  );

  // Obtener sesión anterior
  const { data: previousSession } = trpc.progress.getPreviousSession.useQuery(
    { workoutDayId: selectedDayId!, currentSessionDate: new Date() },
    { enabled: !!selectedDayId && isAuthenticated }
  );

  // Obtener logs de la sesión anterior
  const { data: previousSessionLogs } = trpc.progress.getSessionLogs.useQuery(
    { sessionId: previousSession?.id! },
    { enabled: !!previousSession?.id }
  );

  // Inicializar sets cuando se selecciona un día
  const handleSelectDay = (dayId: string) => {
    setSelectedDayId(Number(dayId));
    setSets([]);
  };

  // Cuando se cargan los ejercicios, crear los sets iniciales
  useMemo(() => {
    if (exercises && exercises.length > 0) {
      const newSets: ExerciseSet[] = [];
      exercises.forEach((exercise) => {
        for (let i = 1; i <= exercise.sets; i++) {
          const previousLog = previousSessionLogs?.find(
            (log) => log.exerciseId === exercise.id && log.setNumber === i
          );
          newSets.push({
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            setNumber: i,
            weight: previousLog?.weight || 0,
            reps: previousLog?.reps || 0,
            rpe: previousLog?.rpe || undefined,
            previousWeight: previousLog?.weight,
            previousReps: previousLog?.reps,
          });
        }
      });
      setSets(newSets);
    }
  }, [exercises, previousSessionLogs]);

  // Actualizar un set
  const updateSet = (index: number, field: keyof ExerciseSet, value: any) => {
    const newSets = [...sets];
    newSets[index] = { ...newSets[index], [field]: value };
    setSets(newSets);
  };

  // Crear sesión
  const createSessionMutation = trpc.progress.createSession.useMutation();
  const logExerciseMutation = trpc.progress.logExercise.useMutation();

  // Mostrar celebración cuando se completa un set
  const handleShowCelebration = (setIndex: number) => {
    const set = sets[setIndex];
    if (set.weight && set.reps) {
      setCelebrationData({
        weight: set.weight,
        reps: set.reps,
        previousWeight: set.previousWeight,
      });
      setShowCelebration(true);
    }
  };

  const handleSaveSession = async () => {
    if (!selectedDayId || sets.length === 0) {
      toast.error("Selecciona un día y registra al menos un ejercicio");
      return;
    }

    setIsLoading(true);
    try {
      // Crear sesión
      const result = await createSessionMutation.mutateAsync({
        workoutDayId: selectedDayId,
        sessionDate: startTime,
        notes: sessionNotes,
      });
      const sessionId = result.sessionId;

      // Registrar cada set
      for (const set of sets) {
        await logExerciseMutation.mutateAsync({
          sessionId: sessionId,
          exerciseId: set.exerciseId,
          setNumber: set.setNumber,
          reps: set.reps,
          weight: set.weight,
          rir: set.rpe,
        });
      }

      toast.success("✅ ¡Sesión registrada exitosamente!");
      // Resetear
      setSelectedDayId(null);
      setSets([]);
      setSessionNotes("");
    } catch (error) {
      toast.error("Error al guardar la sesión");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Inicia Sesión</CardTitle>
            <CardDescription>Debes iniciar sesión para registrar entrenamientos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={`/auth/login`}>Iniciar Sesión</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
              className="hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-6 h-6 text-blue-600" />
                Registrar Entrenamiento
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {startTime.toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Selector de Rutina */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Selecciona tu Rutina</CardTitle>
                <CardDescription>Elige el día de entrenamiento</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={selectedDayId?.toString() || ""} onValueChange={handleSelectDay}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un día..." />
                  </SelectTrigger>
                  <SelectContent>
                    {workoutDays?.map((day) => (
                      <SelectItem key={day.id} value={day.id.toString()}>
                        <div>
                          <p className="font-medium">{day.dayName}</p>
                          <p className="text-xs text-slate-500">{day.focus}</p>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedDayId && (
                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      <strong>💡 Tip:</strong> Intenta superar tu peso anterior o agregar más reps.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Ejercicios */}
          <div className="lg:col-span-2 space-y-4">
            {sets.length === 0 ? (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center text-slate-500">
                    <Play className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Selecciona un día para comenzar</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Agrupar por ejercicio */}
                {exercises?.map((exercise) => {
                  const exerciseSets = sets.filter((s) => s.exerciseId === exercise.id);
                  const firstSetLog = previousSessionLogs?.find(
                    (log) => log.exerciseId === exercise.id && log.setNumber === 1
                  );

                  return (
                    <Card key={exercise.id} className="cyber-card">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              {usingAlternatives[exercise.id] && (exercise as any).alternativeName
                                ? (exercise as any).alternativeName
                                : exercise.name}
                              {(exercise as any).alternativeName && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setUsingAlternatives(prev => ({
                                    ...prev,
                                    [exercise.id]: !prev[exercise.id]
                                  }))}
                                  className="text-neon-cyan hover:text-neon-green"
                                  title={usingAlternatives[exercise.id] ? "Volver al original" : "Usar alternativa"}
                                >
                                  <Shuffle className="w-4 h-4" />
                                </Button>
                              )}
                            </CardTitle>
                            <CardDescription>
                              {exercise.sets} series × {exercise.reps} reps
                              {(exercise as any).alternativeName && !usingAlternatives[exercise.id] && (
                                <span className="ml-2 text-neon-cyan text-xs">
                                  💡 Alt: {(exercise as any).alternativeName}
                                </span>
                              )}
                            </CardDescription>
                          </div>
                          {firstSetLog && (
                            <div className="text-right bg-slate-100 dark:bg-slate-800 p-3 rounded">
                              <p className="text-xs text-slate-600 dark:text-slate-400">Anterior</p>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {firstSetLog.weight}kg × {firstSetLog.reps}
                              </p>
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {exerciseSets.map((set, idx) => {
                          const setIndex = sets.indexOf(set);
                          const suggestedWeight = set.previousWeight
                            ? Math.round(((set.previousWeight as number) + 2.5) * 2) / 2
                            : null;

                          return (
                            <div key={idx} className="grid grid-cols-4 gap-3 items-end p-3 bg-slate-50 dark:bg-slate-800 rounded">
                              <div>
                                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Serie</label>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">{set.setNumber}</p>
                              </div>
                              <div>
                                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Peso (kg)</label>
                                <Input
                                  type="number"
                                  step="0.5"
                                  value={set.weight || ""}
                                  onChange={(e) => updateSet(setIndex, "weight", parseFloat(e.target.value) || 0)}
                                  placeholder="0"
                                  className="dark:bg-slate-700"
                                />
                                {suggestedWeight && (
                                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                    Intenta: {suggestedWeight}kg
                                  </p>
                                )}
                              </div>
                              <div>
                                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Reps</label>
                                <Input
                                  type="number"
                                  value={set.reps || ""}
                                  onChange={(e) => updateSet(setIndex, "reps", parseInt(e.target.value) || 0)}
                                  placeholder="0"
                                  className="dark:bg-slate-700"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">RPE (1-10)</label>
                                <Input
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={set.rpe || ""}
                                  onChange={(e) => updateSet(setIndex, "rpe", parseInt(e.target.value) || undefined)}
                                  placeholder="—"
                                  className="dark:bg-slate-700"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </CardContent>
                    </Card>
                  );
                })}

                {/* Notas de Sesión */}
                <Card>
                  <CardHeader>
                    <CardTitle>Notas de la Sesión</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="Cómo te sentiste, energía, fatiga, lesiones..."
                      value={sessionNotes}
                      onChange={(e) => setSessionNotes(e.target.value)}
                      className="dark:bg-slate-700"
                      rows={4}
                    />
                  </CardContent>
                </Card>

                {/* Botón Guardar */}
                <Button
                  onClick={handleSaveSession}
                  disabled={isLoading}
                  className="w-full h-12 text-lg gap-2"
                  size="lg"
                >
                  <Save className="w-5 h-5" />
                  {isLoading ? "Guardando..." : "Guardar Sesión"}
                </Button>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Celebración de Set Completado */}
      {showCelebration && (
        <SetCompletionCelebration
          weight={celebrationData.weight}
          reps={celebrationData.reps}
          previousWeight={celebrationData.previousWeight}
          onClose={() => setShowCelebration(false)}
        />
      )}
    </div>
  );
}
