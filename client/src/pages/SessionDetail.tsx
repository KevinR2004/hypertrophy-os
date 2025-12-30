import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, Dumbbell, Target, FileText } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function SessionDetail() {
  const params = useParams<{ id: string }>();
  const sessionId = parseInt(params.id || "0");
  const { isAuthenticated, loading: authLoading } = useAuth();

  const { data: session, isLoading } = trpc.progress.getSessionById.useQuery(
    { sessionId },
    { enabled: isAuthenticated && sessionId > 0 }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-12 h-12 animate-pulse mx-auto mb-4 text-[#00ff88]" />
          <p className="text-slate-300">Cargando resumen de sesión...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <Card className="max-w-md bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Inicia Sesión</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-400 mb-4">Debes iniciar sesión para ver el detalle de esta sesión.</p>
            <Button asChild className="w-full bg-[#00ff88] text-black hover:bg-[#00ff88]/80">
              <a href={getLoginUrl()}>Iniciar Sesión</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <Card className="max-w-md bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Sesión no encontrada</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-400 mb-4">No se encontró la sesión de entrenamiento solicitada.</p>
            <Link href="/progress">
              <Button variant="outline" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver a Mi Progreso
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Link href="/progress">
              <Button variant="ghost" size="icon" className="hover:bg-slate-700 text-slate-300">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#00ff88]" />
                Resumen de Sesión
              </h1>
              <p className="text-sm text-slate-400">Vista de solo lectura</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Session Info Card */}
        <Card className="mb-6 bg-slate-800/50 border-slate-700">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl text-[#00ff88]">
                  {session.workoutDay?.dayName || "Entrenamiento Personalizado"}
                </CardTitle>
                {session.workoutDay?.focus && (
                  <p className="text-slate-400 mt-1">{session.workoutDay.focus}</p>
                )}
              </div>
              <div className="bg-gradient-to-br from-[#00ff88] to-[#00d9ff] text-black w-12 h-12 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg">
                {session.workoutDay?.dayNumber || "?"}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Calendar className="w-4 h-4 text-[#00d9ff]" />
                <span>
                  {new Date(session.sessionDate).toLocaleDateString("es-ES", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              {session.durationMinutes && (
                <div className="flex items-center gap-2 text-slate-300">
                  <Clock className="w-4 h-4 text-[#ff006e]" />
                  <span>{session.durationMinutes} minutos</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-300">
                <Target className="w-4 h-4 text-[#b300ff]" />
                <span>{session.exercises.length} ejercicios</span>
              </div>
            </div>
            {session.notes && (
              <div className="mt-4 p-3 bg-slate-700/50 rounded-lg">
                <p className="text-sm text-slate-300">{session.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Exercises List */}
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-[#00ff88]" />
          Ejercicios Realizados
        </h2>

        <div className="space-y-4">
          {session.exercises.map((exercise, index) => (
            <Card key={exercise.id} className="bg-slate-800/50 border-slate-700 overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#00ff88]/20 flex items-center justify-center text-[#00ff88] font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg text-[#00d9ff]">{exercise.name}</CardTitle>
                    <p className="text-xs text-slate-500">
                      Objetivo: {exercise.sets} series × {exercise.reps} | RIR: {exercise.rir}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {exercise.notes && (
                  <p className="text-sm text-slate-400 mb-3 italic">{exercise.notes}</p>
                )}
                
                {/* Sets Grid */}
                <div className="grid grid-cols-3 gap-2 text-center mb-2">
                  <div className="text-xs text-slate-500 font-medium">Serie</div>
                  <div className="text-xs text-slate-500 font-medium">Reps</div>
                  <div className="text-xs text-slate-500 font-medium">Peso (kg)</div>
                </div>
                
                {exercise.logs.length > 0 ? (
                  <div className="space-y-2">
                    {exercise.logs.map((log) => (
                      <div key={log.setNumber} className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-700/30 rounded-lg">
                        <div className="text-slate-300 font-medium">{log.setNumber}</div>
                        <div className="text-[#00ff88] font-bold">{log.performedReps}</div>
                        <div className="text-[#00d9ff] font-bold">{log.performedWeight} kg</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-slate-500">
                    No se registraron series para este ejercicio
                  </div>
                )}

                {/* Summary Stats */}
                {exercise.logs.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-700 flex justify-around text-sm">
                    <div className="text-center">
                      <span className="block text-slate-500">Total Series</span>
                      <span className="text-white font-bold">{exercise.logs.length}</span>
                    </div>
                    <div className="text-center">
                      <span className="block text-slate-500">Total Reps</span>
                      <span className="text-[#00ff88] font-bold">
                        {exercise.logs.reduce((sum, log) => sum + log.performedReps, 0)}
                      </span>
                    </div>
                    <div className="text-center">
                      <span className="block text-slate-500">Peso Máx</span>
                      <span className="text-[#00d9ff] font-bold">
                        {Math.max(...exercise.logs.map(log => log.performedWeight))} kg
                      </span>
                    </div>
                    <div className="text-center">
                      <span className="block text-slate-500">Volumen</span>
                      <span className="text-[#b300ff] font-bold">
                        {exercise.logs.reduce((sum, log) => sum + (log.performedReps * log.performedWeight), 0)} kg
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link href="/progress">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Volver a Mi Progreso
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
