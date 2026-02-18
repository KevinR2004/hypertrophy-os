import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Timer, Pause, Play, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface GlobalWorkoutTimerProps {
  onDurationChange?: (minutes: number) => void;
  isSessionActive?: boolean;
  onSessionEnd?: (minutes: number) => void;
  className?: string;
}

const STORAGE_KEY = "workout_timer_state";

interface TimerState {
  elapsedSeconds: number;
  isRunning: boolean;
  startTime: number | null;
}

export function GlobalWorkoutTimer({
  onDurationChange,
  isSessionActive = false,
  onSessionEnd,
  className,
}: GlobalWorkoutTimerProps) {
  const [timerState, setTimerState] = useState<TimerState>(() => {
    // Cargar estado desde localStorage
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Si el temporizador estaba corriendo, ajustar el tiempo transcurrido
        if (parsed.isRunning && parsed.startTime) {
          const now = Date.now();
          const elapsedSinceStart = Math.floor((now - parsed.startTime) / 1000);
          return {
            elapsedSeconds: parsed.elapsedSeconds + elapsedSinceStart,
            isRunning: true,
            startTime: now,
          };
        }
        return parsed;
      } catch (e) {
        console.error("Error loading timer state:", e);
      }
    }
    return {
      elapsedSeconds: 0,
      isRunning: false,
      startTime: null,
    };
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Guardar estado en localStorage cuando cambia
  useEffect(() => {
    const stateToSave = {
      elapsedSeconds: timerState.elapsedSeconds,
      isRunning: timerState.isRunning,
      startTime: timerState.startTime,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }, [timerState]);

  // Limpiar intervalo al desmontar
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Iniciar temporizador automáticamente cuando la sesión está activa
  useEffect(() => {
    if (isSessionActive && !timerState.isRunning) {
      handleStart();
    }
  }, [isSessionActive]);

  // Actualizar el tiempo cada segundo si está corriendo
  useEffect(() => {
    if (timerState.isRunning) {
      intervalRef.current = setInterval(() => {
        setTimerState((prev) => ({
          ...prev,
          elapsedSeconds: prev.elapsedSeconds + 1,
        }));
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.isRunning]);

  const handleStart = () => {
    if (!timerState.isRunning) {
      setTimerState((prev) => ({
        ...prev,
        isRunning: true,
        startTime: Date.now(),
      }));
    }
  };

  const handlePause = () => {
    setTimerState((prev) => ({
      ...prev,
      isRunning: false,
      startTime: null,
    }));
  };

  const handleReset = () => {
    setTimerState({
      elapsedSeconds: 0,
      isRunning: false,
      startTime: null,
    });
  };

  const handleEndSession = () => {
    const minutes = Math.floor(timerState.elapsedSeconds / 60);
    if (onDurationChange) {
      onDurationChange(minutes);
    }
    if (onSessionEnd) {
      onSessionEnd(minutes);
    }
    // Opcional: resetear después de finalizar
    // handleReset();
  };

  // Formatear tiempo a HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num: number) => num.toString().padStart(2, "0");

    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  return (
    <Card className={cn("fixed bottom-4 right-4 z-50 shadow-2xl border-2 border-blue-300 dark:border-blue-700", className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="font-bold text-slate-800 dark:text-slate-200">Cronómetro de Entrenamiento</span>
          </div>
          {isSessionActive && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleEndSession}
              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-100"
              title="Finalizar sesión y guardar duración"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="text-center mb-4">
          <div className="text-3xl font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 py-2 px-4 rounded-lg">
            {formatTime(timerState.elapsedSeconds)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {Math.floor(timerState.elapsedSeconds / 60)} minutos totales
          </div>
        </div>

        <div className="flex gap-2">
          {timerState.isRunning ? (
            <Button
              onClick={handlePause}
              variant="outline"
              size="sm"
              className="flex-1 gap-2 border-amber-500 text-amber-600 hover:bg-amber-50"
            >
              <Pause className="w-4 h-4" />
              Pausar
            </Button>
          ) : (
            <Button
              onClick={handleStart}
              variant="outline"
              size="sm"
              className="flex-1 gap-2 border-green-500 text-green-600 hover:bg-green-50"
            >
              <Play className="w-4 h-4" />
              Iniciar
            </Button>
          )}
          <Button
            onClick={handleReset}
            variant="outline"
            size="sm"
            className="flex-1 gap-2 border-slate-300 text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="w-4 h-4" />
            Reiniciar
          </Button>
        </div>

        {isSessionActive && (
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Estado:</span>
                <span className="font-medium text-green-600">Sesión activa</span>
              </div>
              <div className="flex justify-between">
                <span>Duración a guardar:</span>
                <span className="font-medium">{Math.floor(timerState.elapsedSeconds / 60)} min</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}