import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";

interface RestTimerProps {
  onClose: () => void;
  defaultSeconds?: number;
}

const REST_TIMER_KEY = "hypertrophy_rest_timer";

export function RestTimer({ onClose, defaultSeconds = 60 }: RestTimerProps) {
  const [seconds, setSeconds] = useState(defaultSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [initialSeconds, setInitialSeconds] = useState(defaultSeconds);
  
  // Delta Timer: almacenar el timestamp de inicio y la duración total
  const startTimeRef = useRef<number | null>(null);
  const totalDurationRef = useRef<number>(defaultSeconds);
  const hasFinishedRef = useRef(false);

  // Guardar estado del timer en localStorage para persistir entre pantalla apagada
  const saveTimerState = useCallback(() => {
    if (startTimeRef.current && isRunning) {
      localStorage.setItem(REST_TIMER_KEY, JSON.stringify({
        startTime: startTimeRef.current,
        totalDuration: totalDurationRef.current,
        initialSeconds,
        isRunning: true,
      }));
    }
  }, [isRunning, initialSeconds]);

  // Restaurar timer al montar (por si la pantalla se apagó)
  useEffect(() => {
    const saved = localStorage.getItem(REST_TIMER_KEY);
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.isRunning && state.startTime) {
          const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
          const remaining = Math.max(0, state.totalDuration - elapsed);
          
          startTimeRef.current = state.startTime;
          totalDurationRef.current = state.totalDuration;
          setInitialSeconds(state.initialSeconds || defaultSeconds);
          
          if (remaining > 0) {
            setSeconds(remaining);
            setIsRunning(true);
          } else {
            // Timer ya terminó mientras la pantalla estaba apagada
            setSeconds(0);
            setIsRunning(false);
            localStorage.removeItem(REST_TIMER_KEY);
            
            // Notificar que el descanso terminó
            toast.success("¡Descanso terminado! Hora de la siguiente serie", {
              duration: 5000,
            });
            if ('vibrate' in navigator) {
              navigator.vibrate([300, 100, 300, 100, 300]);
            }
          }
        }
      } catch {
        localStorage.removeItem(REST_TIMER_KEY);
      }
    }
  }, [defaultSeconds]);

  // Delta Timer: calcular tiempo restante basado en Date.now() - startTime
  useEffect(() => {
    if (!isRunning || !startTimeRef.current) return;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current!) / 1000);
      const remaining = Math.max(0, totalDurationRef.current - elapsed);
      
      setSeconds(remaining);

      if (remaining <= 0 && !hasFinishedRef.current) {
        hasFinishedRef.current = true;
        setIsRunning(false);
        startTimeRef.current = null;
        localStorage.removeItem(REST_TIMER_KEY);
        
        toast.success("¡Descanso terminado! Hora de la siguiente serie", {
          duration: 5000,
        });
        
        // Vibración haptic al finalizar descanso (patrón: largo-corto-largo)
        if ('vibrate' in navigator) {
          navigator.vibrate([300, 100, 300, 100, 300]);
        }
        
        // Play a notification sound (browser notification API)
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Hypertrophy Tracker", {
            body: "¡Descanso terminado! Hora de la siguiente serie",
            icon: "/favicon.ico",
          });
        }
      }
    }, 250); // Actualizar cada 250ms para mayor precisión

    return () => clearInterval(interval);
  }, [isRunning]);

  // Guardar estado cuando cambia visibilidad (pantalla se apaga)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isRunning) {
        saveTimerState();
      } else if (!document.hidden && isRunning && startTimeRef.current) {
        // Recalcular al volver
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const remaining = Math.max(0, totalDurationRef.current - elapsed);
        setSeconds(remaining);
        
        if (remaining <= 0 && !hasFinishedRef.current) {
          hasFinishedRef.current = true;
          setIsRunning(false);
          startTimeRef.current = null;
          localStorage.removeItem(REST_TIMER_KEY);
          
          toast.success("¡Descanso terminado! Hora de la siguiente serie", {
            duration: 5000,
          });
          if ('vibrate' in navigator) {
            navigator.vibrate([300, 100, 300, 100, 300]);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isRunning, saveTimerState]);

  const handleStart = () => {
    hasFinishedRef.current = false;
    if (seconds === 0) {
      // Reset timer
      setSeconds(initialSeconds);
      totalDurationRef.current = initialSeconds;
    } else {
      totalDurationRef.current = seconds; // Usar el tiempo actual como duración
    }
    startTimeRef.current = Date.now();
    setIsRunning(true);
    
    // Guardar inmediatamente en localStorage
    localStorage.setItem(REST_TIMER_KEY, JSON.stringify({
      startTime: Date.now(),
      totalDuration: seconds === 0 ? initialSeconds : seconds,
      initialSeconds,
      isRunning: true,
    }));
  };

  const handlePause = () => {
    if (startTimeRef.current) {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = Math.max(0, totalDurationRef.current - elapsed);
      setSeconds(remaining);
    }
    setIsRunning(false);
    startTimeRef.current = null;
    localStorage.removeItem(REST_TIMER_KEY);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(initialSeconds);
    startTimeRef.current = null;
    hasFinishedRef.current = false;
    localStorage.removeItem(REST_TIMER_KEY);
  };

  const handlePreset = (presetSeconds: number) => {
    setSeconds(presetSeconds);
    setInitialSeconds(presetSeconds);
    setIsRunning(false);
    startTimeRef.current = null;
    hasFinishedRef.current = false;
    localStorage.removeItem(REST_TIMER_KEY);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((initialSeconds - seconds) / initialSeconds) * 100;

  return (
    <Card className="fixed bottom-4 right-4 w-80 shadow-2xl border-2 border-blue-500 bg-white dark:bg-slate-800 z-50 animate-in slide-in-from-bottom-5">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Temporizador de Descanso</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Timer Display */}
        <div className="relative mb-6">
          <div className="text-center">
            <div className="text-6xl font-bold text-blue-600 dark:text-blue-400 mb-2">
              {formatTime(seconds)}
            </div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-2 mb-4">
          {!isRunning ? (
            <Button onClick={handleStart} className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Play className="w-4 h-4 mr-2" />
              Iniciar
            </Button>
          ) : (
            <Button onClick={handlePause} variant="outline" className="flex-1">
              <Pause className="w-4 h-4 mr-2" />
              Pausar
            </Button>
          )}
          <Button onClick={handleReset} variant="outline">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        {/* Presets */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreset(60)}
            className={initialSeconds === 60 ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : ""}
          >
            60s
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreset(90)}
            className={initialSeconds === 90 ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : ""}
          >
            90s
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreset(120)}
            className={initialSeconds === 120 ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : ""}
          >
            120s
          </Button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 text-center">
          Selecciona un preset o usa los controles
        </p>
      </CardContent>
    </Card>
  );
}
