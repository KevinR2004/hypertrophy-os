import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Square, Timer, RotateCcw } from "lucide-react";
import { useDeltaTimer, formatTime } from "@/hooks/useWorkoutLogic";

interface ExerciseInputProps {
  metricType: 'reps' | 'time' | 'distance';
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Vibración Haptic - Vibra el dispositivo si está disponible
 */
const vibrate = (pattern: number | number[]) => {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};

/**
 * Wake Lock API - Mantiene la pantalla encendida
 */
let wakeLock: WakeLockSentinel | null = null;

const requestWakeLock = async () => {
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      console.log('🔆 Wake Lock activado - Pantalla siempre encendida');
    }
  } catch (err) {
    console.log('Wake Lock no disponible:', err);
  }
};

const releaseWakeLock = async () => {
  if (wakeLock) {
    await wakeLock.release();
    wakeLock = null;
    console.log('🌙 Wake Lock liberado - Pantalla normal');
  }
};

/**
 * Componente inteligente que decide qué mostrar:
 * - CASO A: Ejercicio de Tiempo (Plancha, L-Sit) -> Muestra Cronómetro con Play/Stop
 * - CASO B: Ejercicio de Repeticiones (Gym tradicional) -> Input Normal
 * - CASO C: Ejercicio de Distancia -> Input con unidad (metros)
 * 
 * FASE 3 UX Features:
 * - ✅ Cuenta Regresiva 3s antes de iniciar
 * - ✅ Vibración al terminar cuenta regresiva
 * - ✅ Botón Reset para reiniciar a 0
 * - ✅ Full Touch Stop (toda la pantalla es botón stop)
 * - ✅ Wake Lock inteligente (pantalla encendida solo durante cronómetro)
 */
export function ExerciseInput({ 
  metricType, 
  value, 
  onChange, 
  placeholder = "0",
  className = "",
  disabled = false
}: ExerciseInputProps) {
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  
  const { elapsedSeconds, reset } = useDeltaTimer(isTimerRunning, value);

  // Sincronizar el valor del timer con el onChange
  useEffect(() => {
    if (isTimerRunning) {
      onChange(elapsedSeconds);
    }
  }, [elapsedSeconds, isTimerRunning, onChange]);

  // Cleanup wake lock on unmount
  useEffect(() => {
    return () => {
      releaseWakeLock();
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  // Iniciar cuenta regresiva de 3 segundos
  const startCountdown = useCallback(() => {
    setIsCountingDown(true);
    setCountdown(3);
    
    // Vibrar al iniciar cuenta regresiva
    vibrate(100);
    
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Cuenta regresiva terminada
          clearInterval(countdownRef.current!);
          setIsCountingDown(false);
          
          // Vibración fuerte al terminar cuenta regresiva (patrón: largo)
          vibrate([200, 100, 200]);
          
          // Activar Wake Lock y comenzar cronómetro
          requestWakeLock();
          setIsTimerRunning(true);
          
          return 3;
        }
        // Vibración corta en cada número
        vibrate(50);
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleStartTimer = () => {
    if (disabled) return;
    
    // Reiniciar el timer si había un valor previo
    if (value > 0) {
      reset();
      onChange(0);
    }
    
    // Iniciar cuenta regresiva
    startCountdown();
  };

  const handleStopTimer = useCallback(() => {
    if (!isTimerRunning) return;
    
    // Detener y guardar el tiempo
    setIsTimerRunning(false);
    onChange(elapsedSeconds);
    
    // Liberar Wake Lock
    releaseWakeLock();
    
    // Vibración de confirmación
    vibrate(100);
  }, [isTimerRunning, elapsedSeconds, onChange]);

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setIsCountingDown(false);
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    reset();
    onChange(0);
    releaseWakeLock();
    vibrate(50);
  };

  // CASO A: Ejercicio de Tiempo (Plancha, L-Sit, Front Lever Hold)
  if (metricType === 'time') {
    // Si está corriendo el timer, mostrar pantalla completa como botón stop
    if (isTimerRunning) {
      return (
        <div 
          className={`relative ${className}`}
          onClick={handleStopTimer}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === ' ' && handleStopTimer()}
        >
          {/* Full Touch Area - Toda la pantalla es botón stop */}
          <div className="fixed inset-0 z-50 bg-gradient-to-b from-zinc-900/95 to-black/98 flex flex-col items-center justify-center cursor-pointer touch-manipulation">
            {/* Timer Display */}
            <div className="text-center mb-8">
              <div className="text-8xl font-mono font-bold text-green-400 animate-pulse mb-4">
                {formatTime(elapsedSeconds)}
              </div>
              <div className="text-zinc-400 text-lg">
                ⏱️ Isométrico en progreso
              </div>
            </div>
            
            {/* Stop Indicator */}
            <div className="flex flex-col items-center gap-4">
              <div className="w-24 h-24 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/50 animate-pulse">
                <Square className="w-12 h-12 text-white" />
              </div>
              <p className="text-white text-xl font-medium">
                Toca cualquier parte para DETENER
              </p>
              <p className="text-zinc-500 text-sm">
                (o presiona Espacio)
              </p>
            </div>
            
            {/* Reset button in corner */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleResetTimer();
              }}
              className="absolute top-6 right-6 p-3 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors"
            >
              <RotateCcw className="w-6 h-6 text-zinc-400" />
            </button>
          </div>
        </div>
      );
    }

    // Si está en cuenta regresiva, mostrar overlay de countdown
    if (isCountingDown) {
      return (
        <div className={`relative ${className}`}>
          <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center">
            <div className="text-center">
              <div className="text-[12rem] font-bold text-cyan-400 animate-bounce leading-none">
                {countdown}
              </div>
              <p className="text-zinc-400 text-2xl mt-4">
                ¡Prepárate!
              </p>
            </div>
          </div>
        </div>
      );
    }

    // Estado normal - mostrar controles
    return (
      <div className={`flex gap-2 items-center ${className}`}>
        <div className="flex-1 bg-zinc-800/80 border border-zinc-700 text-white p-3 rounded-lg text-center font-mono text-xl flex items-center justify-center gap-2">
          <Timer className="w-5 h-5 text-cyan-400" />
          <span className="text-white">
            {formatTime(value)}
          </span>
        </div>
        
        {/* Botón Play */}
        <Button
          type="button"
          onClick={handleStartTimer}
          disabled={disabled}
          size="icon"
          className="h-12 w-12 bg-green-600 hover:bg-green-700"
        >
          <Play className="w-5 h-5" />
        </Button>
        
        {/* Botón Reset - siempre visible si hay valor */}
        {value > 0 && (
          <Button
            type="button"
            onClick={handleResetTimer}
            disabled={disabled}
            variant="outline"
            size="icon"
            className="h-12 w-12 border-zinc-600 hover:bg-zinc-700"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
        )}
      </div>
    );
  }

  // CASO C: Ejercicio de Distancia
  if (metricType === 'distance') {
    return (
      <div className={`flex gap-2 items-center ${className}`}>
        <Input
          type="number"
          value={value === 0 ? "" : value}
          onChange={(e) => {
            const val = Number(e.target.value);
            onChange(isNaN(val) ? 0 : val);
          }}
          placeholder={placeholder}
          disabled={disabled}
          min={0}
          className="bg-zinc-800/80 border-zinc-700 text-white text-center text-xl font-bold"
        />
        <span className="text-zinc-400 text-sm">m</span>
      </div>
    );
  }

  // CASO B: Ejercicio de Repeticiones (Gym tradicional) -> Input Normal
  return (
    <Input
      type="number"
      value={value === 0 ? "" : value}
      onChange={(e) => {
        const val = Number(e.target.value);
        onChange(isNaN(val) ? 0 : val);
      }}
      placeholder={placeholder}
      disabled={disabled}
      min={0}
      className={`bg-zinc-800/80 border-zinc-700 text-white text-center text-xl font-bold ${className}`}
    />
  );
}

/**
 * Componente para selector de Lastre/Asistencia
 * Usado para ejercicios de calistenia con peso añadido o bandas elásticas
 */
interface AddedWeightInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function AddedWeightInput({ value, onChange, disabled = false }: AddedWeightInputProps) {
  const [mode, setMode] = useState<'none' | 'added' | 'assisted'>(
    value > 0 ? 'added' : value < 0 ? 'assisted' : 'none'
  );

  const handleModeChange = (newMode: 'none' | 'added' | 'assisted') => {
    setMode(newMode);
    if (newMode === 'none') {
      onChange(0);
    } else if (newMode === 'added' && value <= 0) {
      onChange(5); // Default 5kg lastre
    } else if (newMode === 'assisted' && value >= 0) {
      onChange(-10); // Default -10kg asistencia
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1">
        <Button
          type="button"
          variant={mode === 'none' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleModeChange('none')}
          disabled={disabled}
          className="text-xs"
        >
          Sin peso
        </Button>
        <Button
          type="button"
          variant={mode === 'added' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleModeChange('added')}
          disabled={disabled}
          className="text-xs bg-green-600 hover:bg-green-700"
        >
          +Lastre
        </Button>
        <Button
          type="button"
          variant={mode === 'assisted' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleModeChange('assisted')}
          disabled={disabled}
          className="text-xs bg-blue-600 hover:bg-blue-700"
        >
          -Asistencia
        </Button>
      </div>
      
      {mode !== 'none' && (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            value={Math.abs(value)}
            onChange={(e) => {
              const absVal = Number(e.target.value) || 0;
              onChange(mode === 'assisted' ? -absVal : absVal);
            }}
            disabled={disabled}
            min={0}
            step={0.5}
            className="w-20 bg-zinc-800/80 border-zinc-700 text-white text-center"
          />
          <span className="text-zinc-400 text-sm">kg</span>
          <span className={`text-xs ${mode === 'added' ? 'text-green-400' : 'text-blue-400'}`}>
            {mode === 'added' ? '(Chaleco/Disco)' : '(Banda elástica)'}
          </span>
        </div>
      )}
    </div>
  );
}

export default ExerciseInput;
