import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Square, Timer } from "lucide-react";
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
 * Componente inteligente que decide qué mostrar:
 * - CASO A: Ejercicio de Tiempo (Plancha, L-Sit) -> Muestra Cronómetro con Play/Stop
 * - CASO B: Ejercicio de Repeticiones (Gym tradicional) -> Input Normal
 * - CASO C: Ejercicio de Distancia -> Input con unidad (metros)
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
  const { elapsedSeconds, reset } = useDeltaTimer(isTimerRunning, value);

  // Sincronizar el valor del timer con el onChange
  useEffect(() => {
    if (isTimerRunning) {
      onChange(elapsedSeconds);
    }
  }, [elapsedSeconds, isTimerRunning, onChange]);

  const handleToggleTimer = () => {
    if (isTimerRunning) {
      // Detener y guardar el tiempo
      setIsTimerRunning(false);
      onChange(elapsedSeconds);
    } else {
      // Iniciar desde el valor actual
      setIsTimerRunning(true);
    }
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    reset();
    onChange(0);
  };

  // CASO A: Ejercicio de Tiempo (Plancha, L-Sit, Front Lever Hold)
  if (metricType === 'time') {
    return (
      <div className={`flex gap-2 items-center ${className}`}>
        <div className="flex-1 bg-zinc-800/80 border border-zinc-700 text-white p-3 rounded-lg text-center font-mono text-xl flex items-center justify-center gap-2">
          <Timer className="w-5 h-5 text-cyan-400" />
          <span className={isTimerRunning ? "text-green-400 animate-pulse" : "text-white"}>
            {formatTime(isTimerRunning ? elapsedSeconds : value)}
          </span>
        </div>
        <Button
          type="button"
          onClick={handleToggleTimer}
          disabled={disabled}
          variant={isTimerRunning ? "destructive" : "default"}
          size="icon"
          className={`h-12 w-12 ${isTimerRunning ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}
        >
          {isTimerRunning ? (
            <Square className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5" />
          )}
        </Button>
        {value > 0 && !isTimerRunning && (
          <Button
            type="button"
            onClick={handleResetTimer}
            disabled={disabled}
            variant="outline"
            size="icon"
            className="h-12 w-12 border-zinc-600"
          >
            ↺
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
