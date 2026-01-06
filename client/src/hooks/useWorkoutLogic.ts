import { useState, useEffect, useRef } from 'react';

/**
 * 1. Hook para Timer que NO se congela (Delta Time)
 * Soluciona el problema de que el timer se pare al apagar la pantalla.
 * En lugar de sumar +1 cada segundo, calcula la diferencia real desde el inicio.
 * Esto funciona aunque el celular hiberne 1 hora.
 */
export const useDeltaTimer = (isRunning: boolean, initialSeconds: number = 0) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(initialSeconds);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning) {
      // Si iniciamos, guardamos el timestamp actual menos lo que ya llevamos
      startTimeRef.current = Date.now() - (elapsedSeconds * 1000);

      interval = setInterval(() => {
        // En lugar de sumar +1, calculamos la diferencia real
        // Esto funciona aunque el celular hiberne 1 hora
        setElapsedSeconds(Math.floor((Date.now() - (startTimeRef.current || 0)) / 1000));
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning]);

  // Reset function
  const reset = () => {
    setElapsedSeconds(0);
    startTimeRef.current = null;
  };

  return { elapsedSeconds, reset };
};

/**
 * 2. Hook para Persistencia (Draft Saving)
 * Guarda el estado de los inputs en localStorage en cada cambio.
 * Al recargar la página, recupera los datos guardados.
 * Soluciona el problema de perder datos al bloquear el móvil o cambiar de app.
 */
export const usePersistentInput = <T>(key: string, initialValue: T) => {
  const [value, setValue] = useState<T>(() => {
    // Al iniciar, busca si hay algo guardado en el navegador
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          return JSON.parse(saved) as T;
        } catch {
          return initialValue;
        }
      }
    }
    return initialValue;
  });

  useEffect(() => {
    // Cada vez que escribes, guarda en local
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  // Clear function para limpiar después de guardar exitosamente
  const clear = () => {
    localStorage.removeItem(key);
    setValue(initialValue);
  };

  return [value, setValue, clear] as const;
};

/**
 * 3. Hook para Countdown Timer (Timer de descanso)
 * Usa Delta Time para ser preciso incluso con pantalla apagada.
 */
export const useDeltaCountdown = (
  targetSeconds: number,
  isRunning: boolean,
  onComplete?: () => void
) => {
  const [remainingSeconds, setRemainingSeconds] = useState(targetSeconds);
  const startTimeRef = useRef<number | null>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    setRemainingSeconds(targetSeconds);
    hasCompletedRef.current = false;
  }, [targetSeconds]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning && remainingSeconds > 0) {
      startTimeRef.current = Date.now();
      const initialRemaining = remainingSeconds;

      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - (startTimeRef.current || 0)) / 1000);
        const newRemaining = Math.max(0, initialRemaining - elapsed);
        setRemainingSeconds(newRemaining);

        if (newRemaining === 0 && !hasCompletedRef.current) {
          hasCompletedRef.current = true;
          onComplete?.();
        }
      }, 100); // Update más frecuente para mejor precisión
    }

    return () => clearInterval(interval);
  }, [isRunning, onComplete]);

  const reset = (newTarget?: number) => {
    setRemainingSeconds(newTarget ?? targetSeconds);
    startTimeRef.current = null;
    hasCompletedRef.current = false;
  };

  return { remainingSeconds, reset };
};

/**
 * 4. Hook para Duración de Sesión (Cronómetro Global)
 * Inicia automáticamente al montar y guarda el tiempo total.
 */
export const useSessionDuration = (sessionId: string | number) => {
  const storageKey = `session_start_${sessionId}`;
  
  const [startTime] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return parseInt(saved, 10);
      }
      const now = Date.now();
      localStorage.setItem(storageKey, now.toString());
      return now;
    }
    return Date.now();
  });

  const [durationMinutes, setDurationMinutes] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 60000);
      setDurationMinutes(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const endSession = () => {
    const finalDuration = Math.floor((Date.now() - startTime) / 60000);
    localStorage.removeItem(storageKey);
    return finalDuration;
  };

  return { durationMinutes, endSession, startTime };
};

/**
 * Utilidad: Formatear segundos a MM:SS
 */
export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Utilidad: Formatear segundos a HH:MM:SS
 */
export const formatTimeHMS = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};
