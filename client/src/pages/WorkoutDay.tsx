import { trpc } from "@/lib/trpc";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Dumbbell, Clock, Zap, Timer, Check, Save, ChevronDown, ChevronUp, History, Wifi, WifiOff, StickyNote, Image, PlayCircle, X } from "lucide-react";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { RestTimer } from "@/components/RestTimer";
import { SupplementCheckoutModal } from "@/components/SupplementCheckoutModal";
import { ExerciseInput } from "@/components/ExerciseInput";

interface ExerciseLog {
  setNumber: number;
  reps: number;
  weight: number;
  duration: number; // Para ejercicios de tiempo (calistenia)
  saved: boolean;
}

interface ExerciseState {
  logs: ExerciseLog[];
  expanded: boolean;
  completed: boolean;
  note: string;
}

interface PendingLog {
  exerciseId: number;
  setNumber: number;
  reps: number;
  weight: number;
  timestamp: number;
}

interface OfflineSession {
  sessionId: number | null;
  workoutDayId: number;
  pendingLogs: PendingLog[];
  exerciseNotes: Record<number, string>;
}

interface WakeLockSentinel {
  release(): Promise<void>;
}

const OFFLINE_STORAGE_KEY = "hypertrophy_offline_session";
const DRAFT_STORAGE_KEY = "workout_ui_draft";
const BACK_PRESS_TIMEOUT = 3000; // 3 seconds to press back again

export default function WorkoutDay() {
  const [, params] = useRoute("/workout/:dayId");
  const dayId = params?.dayId ? parseInt(params.dayId) : 0;
  const { user, isAuthenticated } = useAuth();
  const [backPressedOnce, setBackPressedOnce] = useState(false);
  const backPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cargar días estándar y personalizados
  const { data: workoutDays } = trpc.workout.getDays.useQuery();
  const { data: customDays } = trpc.workout.getCustomDays.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  // Cargar ejercicios estándar
  const { data: standardExercises, isLoading: loadingStandard } = trpc.workout.getExercises.useQuery({ dayId });
  
  // Cargar ejercicios personalizados
  const { data: customExercises, isLoading: loadingCustom } = trpc.workout.getCustomExercises.useQuery(
    { customDayId: dayId },
    { enabled: isAuthenticated }
  );
  
  const { data: lastWeights } = trpc.progress.getLastWeights.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Determinar si es un día estándar o personalizado
  const currentStandardDay = workoutDays?.find((d) => d.id === dayId);
  const currentCustomDay = customDays?.find((d) => d.id === dayId);
  const currentDay = currentStandardDay || currentCustomDay;
  
  // Usar ejercicios personalizados si existen, sino estándar (memoizado para evitar loop infinito)
  const exercises = useMemo(() => {
    if (customExercises && customExercises.length > 0) {
      return customExercises.map(ex => ({
        ...ex,
        workoutDayId: ex.customWorkoutDayId,
        isSuperset: ex.isSuperset === 1,
        metricType: ex.metricType || 'reps', // Asegurar que metricType se pase
      }));
    }
    return standardExercises;
  }, [customExercises, standardExercises]);
  
  const isLoading = loadingStandard || loadingCustom;

  const [showTimer, setShowTimer] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [exerciseStates, setExerciseStates] = useState<Record<number, ExerciseState>>({});
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [hasPendingSync, setHasPendingSync] = useState(false);
  const [showSupplementModal, setShowSupplementModal] = useState(false);
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ type: 'image' | 'video'; url: string } | null>(null);
  const [draftRestored, setDraftRestored] = useState(false); // Flag para evitar sobreescribir draft
  const [sessionElapsed, setSessionElapsed] = useState(0); // Segundos transcurridos en la sesión

  const SESSION_START_KEY = "workout_session_start";

  const createSessionMutation = trpc.progress.createSession.useMutation();
  const logExerciseMutation = trpc.progress.logExercise.useMutation();
  const saveNotesMutation = trpc.progress.saveExerciseNotes.useMutation();
  const trpcUtils = trpc.useUtils();

  // Cargar notas de la última sesión para este día
  const { data: lastSessionNotes } = trpc.progress.getLastSessionNotes.useQuery(
    { workoutDayId: dayId },
    { enabled: isAuthenticated && dayId > 0 }
  );

  // CRONÓMETRO DE SESIÓN: Timer basado en Date.now() para sobrevivir recargas
  useEffect(() => {
    if (!isSessionActive) {
      setSessionElapsed(0);
      return;
    }

    // Obtener o establecer el inicio de la sesión
    let startTime = parseInt(localStorage.getItem(SESSION_START_KEY) || "0", 10);
    if (!startTime) {
      startTime = Date.now();
      localStorage.setItem(SESSION_START_KEY, String(startTime));
    }

    // Calcular elapsed inmediatamente
    setSessionElapsed(Math.floor((Date.now() - startTime) / 1000));

    const interval = setInterval(() => {
      setSessionElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [isSessionActive]);

  // Formatear tiempo HH:MM:SS
  const formatSessionTime = (totalSeconds: number): string => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // FASE 1: Draft Saving - Guardar estado de ejercicios en localStorage
  useEffect(() => {
    if (isSessionActive && sessionId) {
      const draft = {
        exerciseStates,
        isSessionActive,
        sessionId,
        dayId,
        timestamp: Date.now(),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    }
  }, [exerciseStates, isSessionActive, sessionId, dayId]);

  // RESTAURAR SESIÓN: Cargar datos desde BD + localStorage al montar
  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        const isRecent = (Date.now() - draft.timestamp) < 24 * 60 * 60 * 1000;
        if (draft.dayId === dayId && draft.isSessionActive && isRecent) {
          // Restaurar sesión automáticamente (sin prompt) - los datos están en BD
          setIsSessionActive(draft.isSessionActive);
          setSessionId(draft.sessionId);
          setDraftRestored(true);

          // Cargar logs guardados desde la BD para restaurar campos
          if (draft.sessionId) {
            trpcUtils.progress.getSessionLogs.fetch({ sessionId: draft.sessionId }).then((savedLogs) => {
              if (savedLogs && savedLogs.length > 0 && exercises) {
                setExerciseStates((prev) => {
                  const updated = { ...prev };
                  // Primero restaurar el draft local (tiene datos no guardados)
                  const draftStates = draft.exerciseStates as Record<number, ExerciseState>;
                  for (const [exId, exState] of Object.entries(draftStates)) {
                    if (updated[Number(exId)]) {
                      updated[Number(exId)] = exState;
                    }
                  }
                  // Luego sobreescribir con datos de BD (fuente de verdad para sets guardados)
                  for (const log of savedLogs) {
                    const exId = log.exerciseId;
                    if (updated[exId]) {
                      const setIdx = log.setNumber - 1;
                      if (updated[exId].logs[setIdx]) {
                        updated[exId].logs[setIdx] = {
                          ...updated[exId].logs[setIdx],
                          reps: log.reps,
                          weight: typeof log.weight === 'string' ? parseFloat(log.weight) : log.weight,
                          duration: log.duration || 0,
                          saved: true,
                        };
                      }
                    }
                    // Marcar ejercicio como completado si todos los sets están guardados
                    if (updated[exId]) {
                      const allSaved = updated[exId].logs.every(l => l.saved);
                      if (allSaved) {
                        updated[exId].completed = true;
                        updated[exId].expanded = false;
                      }
                    }
                  }
                  return updated;
                });
              } else {
                // Sin logs en BD, restaurar solo del draft local
                setExerciseStates(draft.exerciseStates as Record<number, ExerciseState>);
              }
            }).catch(() => {
              // Si falla la carga de BD, usar draft local como fallback
              setExerciseStates(draft.exerciseStates as Record<number, ExerciseState>);
            });
          } else {
            // Sin sessionId, usar draft local
            setExerciseStates(draft.exerciseStates as Record<number, ExerciseState>);
          }
        } else if (!isRecent) {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        }
      } catch (error) {
        console.error("Error al restaurar draft:", error);
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    }
  }, [dayId, exercises]);

  // FASE 2: Wake Lock API - Mantener pantalla encendida durante sesión activa
  // Usar ref para evitar loop infinito (no incluir wakeLock en dependencias)
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    let cleanupVisibility: (() => void) | undefined;

    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          const lock = await (navigator as any).wakeLock.request('screen');
          wakeLockRef.current = lock;
          setWakeLock(lock);
          console.log('Wake Lock activado');
        }
      } catch (error) {
        console.warn('Wake Lock no disponible o rechazado:', error);
      }
    };

    const releaseWakeLock = async () => {
      if (wakeLockRef.current) {
        try {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
          setWakeLock(null);
          console.log('Wake Lock liberado');
        } catch (error) {
          console.error('Error al liberar Wake Lock:', error);
        }
      }
    };

    // Re-adquirir Wake Lock cuando la pestaña vuelve a ser visible
    const handleVisibilityChange = async () => {
      if (!document.hidden && isSessionActive) {
        await requestWakeLock();
      }
    };

    if (isSessionActive) {
      requestWakeLock();
      document.addEventListener('visibilitychange', handleVisibilityChange);
      cleanupVisibility = () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    } else {
      releaseWakeLock();
    }

    return () => {
      releaseWakeLock();
      cleanupVisibility?.();
    };
  }, [isSessionActive]); // Solo depende de isSessionActive, NO de wakeLock

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Conexión restaurada");
      syncPendingData();
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.warning("Sin conexión - Los datos se guardarán localmente");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Check for pending offline data on mount
  useEffect(() => {
    const offlineData = localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (offlineData) {
      setHasPendingSync(true);
      if (isOnline) {
        syncPendingData();
      }
    }
  }, [isOnline]);

  // Initialize exercise states when exercises load (SOLO si no se restauró un draft)
  useEffect(() => {
    if (exercises && !draftRestored) {
      const initialStates: Record<number, ExerciseState> = {};
      exercises.forEach((exercise, index) => {
        // Pre-fill with last used weight if available
        const lastWeight = lastWeights?.[exercise.id];
        
        initialStates[exercise.id] = {
          logs: Array.from({ length: exercise.sets }, (_, i) => ({
            setNumber: i + 1,
            reps: 0,
            weight: lastWeight?.weight || 0,
            duration: 0, // Para ejercicios de tiempo (calistenia)
            saved: false,
          })),
          expanded: index === 0,
          completed: false,
          note: "",
        };
      });
      setExerciseStates(initialStates);
    }
  }, [exercises, lastWeights, draftRestored]);

  const saveToOfflineStorage = useCallback((data: OfflineSession) => {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(data));
    setHasPendingSync(true);
  }, []);

  const syncPendingData = useCallback(async () => {
    const offlineData = localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (!offlineData) return;

    try {
      const data: OfflineSession = JSON.parse(offlineData);
      
      // If we have pending logs but no session ID, we need to create a session first
      if (data.pendingLogs.length > 0) {
        let syncSessionId = data.sessionId;
        
        if (!syncSessionId) {
          const { sessionId: newSessionId } = await createSessionMutation.mutateAsync({
            workoutDayId: data.workoutDayId,
            sessionDate: new Date(data.pendingLogs[0].timestamp),
          });
          syncSessionId = newSessionId;
        }

        // Sync all pending logs
        for (const log of data.pendingLogs) {
          await logExerciseMutation.mutateAsync({
            sessionId: syncSessionId,
            exerciseId: log.exerciseId,
            setNumber: log.setNumber,
            reps: log.reps,
            weight: log.weight,
          });
        }

        toast.success(`${data.pendingLogs.length} registros sincronizados`);
      }

      // Clear offline storage
      localStorage.removeItem(OFFLINE_STORAGE_KEY);
      setHasPendingSync(false);
    } catch (error) {
      console.error("Error syncing offline data:", error);
      toast.error("Error al sincronizar datos offline");
    }
  }, [createSessionMutation, logExerciseMutation]);

  const handleStartSession = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    if (isOnline) {
      try {
        const { sessionId: newSessionId } = await createSessionMutation.mutateAsync({
          workoutDayId: dayId,
          sessionDate: new Date(),
        });
        setSessionId(newSessionId);
        setIsSessionActive(true);
        toast.success("¡Sesión iniciada! Registra tus ejercicios conforme los completes.");
      } catch (error) {
        toast.error("Error al iniciar la sesión");
        console.error(error);
      }
    } else {
      // Start offline session
      setIsSessionActive(true);
      saveToOfflineStorage({
        sessionId: null,
        workoutDayId: dayId,
        pendingLogs: [],
        exerciseNotes: {},
      });
      toast.info("Sesión iniciada en modo offline");
    }
  };

  const handleUpdateLog = (exerciseId: number, setIndex: number, field: 'reps' | 'weight' | 'duration', value: number) => {
    setExerciseStates((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        logs: prev[exerciseId].logs.map((log, i) =>
          i === setIndex ? { ...log, [field]: value } : log
        ),
      },
    }));
  };

  const handleUpdateNote = (exerciseId: number, note: string) => {
    setExerciseStates((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        note,
      },
    }));

    // Save note to localStorage for persistence
    const savedNotes = JSON.parse(localStorage.getItem("exercise_notes") || "{}");
    savedNotes[exerciseId] = note;
    localStorage.setItem("exercise_notes", JSON.stringify(savedNotes));
  };

  // Load saved notes on mount
  useEffect(() => {
    const savedNotes = JSON.parse(localStorage.getItem("exercise_notes") || "{}");
    if (Object.keys(savedNotes).length > 0 && exercises) {
      setExerciseStates((prev) => {
        const updated = { ...prev };
        Object.entries(savedNotes).forEach(([exerciseId, note]) => {
          if (updated[Number(exerciseId)]) {
            updated[Number(exerciseId)] = {
              ...updated[Number(exerciseId)],
              note: note as string,
            };
          }
        });
        return updated;
      });
    }
  }, [exercises]);

  const handleSaveSet = async (exerciseId: number, setIndex: number) => {
    if (!isSessionActive) {
      toast.error("Primero inicia una sesión de entrenamiento");
      return;
    }

    const log = exerciseStates[exerciseId]?.logs[setIndex];
    const exercise = exercises?.find(e => e.id === exerciseId);
    const isTimeExercise = exercise?.metricType === 'time';
    
    // Validar según tipo de ejercicio
    if (!log || (isTimeExercise ? log.duration === 0 : log.reps === 0)) {
      toast.error(isTimeExercise ? "Registra el tiempo primero" : "Ingresa al menos las repeticiones");
      return;
    }

    if (isOnline && sessionId) {
      try {
        await logExerciseMutation.mutateAsync({
          sessionId,
          exerciseId,
          setNumber: log.setNumber,
          reps: isTimeExercise ? 1 : log.reps, // Para tiempo, reps=1 como placeholder
          weight: log.weight,
          duration: isTimeExercise ? log.duration : undefined, // Solo enviar duration si es ejercicio de tiempo
        });

        markSetAsSaved(exerciseId, setIndex);
        toast.success(`Serie ${log.setNumber} guardada ${isTimeExercise ? `(${log.duration}s)` : ''}`);
      } catch (error) {
        // If online save fails, save offline
        saveSetOffline(exerciseId, log);
        toast.warning("Guardado localmente (sin conexión)");
      }
    } else {
      // Save offline
      saveSetOffline(exerciseId, log);
      markSetAsSaved(exerciseId, setIndex);
      toast.success(`Serie ${log.setNumber} guardada localmente`);
    }
  };

  const saveSetOffline = (exerciseId: number, log: ExerciseLog) => {
    const offlineData = localStorage.getItem(OFFLINE_STORAGE_KEY);
    const data: OfflineSession = offlineData
      ? JSON.parse(offlineData)
      : { sessionId, workoutDayId: dayId, pendingLogs: [], exerciseNotes: {} };

    data.pendingLogs.push({
      exerciseId,
      setNumber: log.setNumber,
      reps: log.reps,
      weight: log.weight,
      timestamp: Date.now(),
    });

    saveToOfflineStorage(data);
  };

  const markSetAsSaved = (exerciseId: number, setIndex: number) => {
    setExerciseStates((prev) => {
      const updatedLogs = prev[exerciseId].logs.map((l, i) =>
        i === setIndex ? { ...l, saved: true } : l
      );
      const allSetsSaved = updatedLogs.every((l) => l.saved);

      return {
        ...prev,
        [exerciseId]: {
          ...prev[exerciseId],
          logs: updatedLogs,
          completed: allSetsSaved,
          expanded: allSetsSaved ? false : prev[exerciseId].expanded,
        },
      };
    });

    // Auto-expand next exercise if all sets saved
    const state = exerciseStates[exerciseId];
    const updatedLogs = state.logs.map((l, i) => (i === setIndex ? { ...l, saved: true } : l));
    const allSetsSaved = updatedLogs.every((l) => l.saved);

    if (allSetsSaved && exercises) {
      const currentIndex = exercises.findIndex((e) => e.id === exerciseId);
      const nextExercise = exercises[currentIndex + 1];
      if (nextExercise) {
        setExerciseStates((prev) => ({
          ...prev,
          [nextExercise.id]: {
            ...prev[nextExercise.id],
            expanded: true,
          },
        }));
      }
    }
  };

  const handleSaveAllSets = async (exerciseId: number) => {
    if (!isSessionActive) {
      toast.error("Primero inicia una sesión de entrenamiento");
      return;
    }

    const logs = exerciseStates[exerciseId]?.logs || [];
    const unsavedLogs = logs.filter((log) => !log.saved && log.reps > 0);

    if (unsavedLogs.length === 0) {
      toast.error("No hay series para guardar");
      return;
    }

    let savedCount = 0;

    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      if (!log.saved && log.reps > 0) {
        if (isOnline && sessionId) {
          try {
            await logExerciseMutation.mutateAsync({
              sessionId,
              exerciseId,
              setNumber: log.setNumber,
              reps: log.reps,
              weight: log.weight,
            });
            savedCount++;
          } catch (error) {
            saveSetOffline(exerciseId, log);
          }
        } else {
          saveSetOffline(exerciseId, log);
          savedCount++;
        }
      }
    }

    setExerciseStates((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        logs: prev[exerciseId].logs.map((l) => (l.reps > 0 ? { ...l, saved: true } : l)),
        completed: true,
        expanded: false,
      },
    }));

    toast.success(`¡${savedCount} series guardadas!`);

    // Auto-expand next exercise
    if (exercises) {
      const currentIndex = exercises.findIndex((e) => e.id === exerciseId);
      const nextExercise = exercises[currentIndex + 1];
      if (nextExercise) {
        setExerciseStates((prev) => ({
          ...prev,
          [nextExercise.id]: {
            ...prev[nextExercise.id],
            expanded: true,
          },
        }));
      }
    }
  };

  const toggleExerciseExpanded = (exerciseId: number) => {
    setExerciseStates((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        expanded: !prev[exerciseId]?.expanded,
      },
    }));
  };

  const handleEndSession = () => {
    const completedCount = Object.values(exerciseStates).filter((s) => s.completed).length;
    const totalCount = exercises?.length || 0;

    if (hasPendingSync && isOnline) {
      syncPendingData();
    }

    if (completedCount < totalCount) {
      toast.info(`Sesión finalizada. Completaste ${completedCount}/${totalCount} ejercicios.`);
    } else {
      toast.success("¡Excelente! Completaste todos los ejercicios. ¡Buen trabajo!");
    }

    // Guardar notas en BD antes de mostrar supplement modal
    if (sessionId) {
      const notesToSave = Object.entries(exerciseStates)
        .filter(([_, state]) => state.note && state.note.trim())
        .map(([exerciseId, state]) => ({
          exerciseId: Number(exerciseId),
          note: state.note,
        }));
      if (notesToSave.length > 0) {
        saveNotesMutation.mutate({ sessionId, notes: notesToSave });
      }
    }

    // Limpiar notas de localStorage al finalizar (ya están en BD)
    localStorage.removeItem("exercise_notes");

    // Show supplement checkout modal
    setShowSupplementModal(true);
  };

  const handleSupplementCheckoutComplete = () => {
    setIsSessionActive(false);
    setSessionId(null);
    setShowSupplementModal(false);
    setDraftRestored(false); // Resetear flag para futuras sesiones
    // Limpiar draft y cronómetro al completar checkout
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    localStorage.removeItem(SESSION_START_KEY);
    setSessionElapsed(0);
  };

  const useLastWeight = (exerciseId: number) => {
    const lastWeight = lastWeights?.[exerciseId];
    if (lastWeight) {
      setExerciseStates((prev) => ({
        ...prev,
        [exerciseId]: {
          ...prev[exerciseId],
          logs: prev[exerciseId].logs.map((log) => ({
            ...log,
            weight: lastWeight.weight,
          })),
        },
      }));
      toast.success(`Peso anterior aplicado: ${lastWeight.weight}kg`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-12 h-12 animate-pulse mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600 dark:text-slate-300">Cargando ejercicios...</p>
        </div>
      </div>
    );
  }

  const completedExercises = Object.values(exerciseStates).filter((s) => s.completed).length;
  const totalExercises = exercises?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-slate-100 dark:hover:bg-slate-700"
                onClick={() => {
                  if (!isSessionActive) {
                    window.location.href = "/";
                    return;
                  }
                  if (backPressedOnce) {
                    // Second press - navigate away
                    if (backPressTimerRef.current) clearTimeout(backPressTimerRef.current);
                    window.location.href = "/";
                  } else {
                    // First press - show warning
                    setBackPressedOnce(true);
                    toast.warning("Sesión activa. Toca de nuevo para salir.", { duration: 3000 });
                    backPressTimerRef.current = setTimeout(() => {
                      setBackPressedOnce(false);
                    }, BACK_PRESS_TIMEOUT);
                  }
                }}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="bg-gradient-to-br from-blue-600 to-purple-600 text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold shadow-lg">
                    {currentDay?.dayNumber}
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {currentDay?.dayName}
                  </h1>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 ml-13">
                  {currentDay?.focus}
                </p>
              </div>
            </div>
            <div className="flex gap-2 items-center">
              {/* Online/Offline indicator + Session Timer */}
              <div className="flex items-center gap-2">
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                  isOnline ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                }`}>
                  {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {isOnline ? "Online" : "Offline"}
                </div>
                {isSessionActive && (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-mono font-bold">
                    <Timer className="w-3 h-3" />
                    {formatSessionTime(sessionElapsed)}
                  </div>
                )}
              </div>
              
              {hasPendingSync && (
                <Button
                  onClick={syncPendingData}
                  variant="outline"
                  size="sm"
                  className="gap-1 text-orange-600 border-orange-300"
                  disabled={!isOnline}
                >
                  <Save className="w-3 h-3" />
                  Sincronizar
                </Button>
              )}

              <Button onClick={() => setShowTimer(!showTimer)} variant="outline" className="gap-2">
                <Timer className="w-4 h-4" />
                Temporizador
              </Button>
              {!isSessionActive ? (
                <Button
                  onClick={handleStartSession}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-md gap-2"
                  disabled={createSessionMutation.isPending}
                >
                  <Zap className="w-4 h-4" />
                  {createSessionMutation.isPending ? "Iniciando..." : "Iniciar Sesión"}
                </Button>
              ) : (
                <Button
                  onClick={handleEndSession}
                  variant="outline"
                  className="gap-2 border-green-500 text-green-600 hover:bg-green-50"
                >
                  <Check className="w-4 h-4" />
                  Finalizar ({completedExercises}/{totalExercises})
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Session Progress Bar */}
      {isSessionActive && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 px-4 py-3">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Progreso de la sesión
              </span>
              <span className="text-sm text-blue-600 dark:text-blue-400">
                {completedExercises}/{totalExercises} ejercicios completados
              </span>
            </div>
            <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(completedExercises / totalExercises) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-4">
          {exercises?.map((exercise, index) => {
            const state = exerciseStates[exercise.id];
            const isExpanded = state?.expanded ?? false;
            const isCompleted = state?.completed ?? false;
            const lastWeight = lastWeights?.[exercise.id];

            return (
              <Card
                key={exercise.id}
                className={`${
                  isCompleted
                    ? "border-l-4 border-l-green-500 bg-green-50/50 dark:bg-green-900/10"
                    : exercise.isSuperset
                    ? "border-l-4 border-l-purple-500 bg-purple-50/50 dark:bg-purple-900/10"
                    : "bg-white dark:bg-slate-800"
                } hover:shadow-lg transition-all duration-200`}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => isSessionActive && toggleExerciseExpanded(exercise.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                          #{index + 1}
                        </span>
                        {isCompleted && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                            <Check className="w-3 h-3 mr-1" />
                            Completado
                          </Badge>
                        )}
                        {exercise.isSuperset && !isCompleted && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                            Superserie
                          </Badge>
                        )}
                        {/* Etiqueta visual para Tiempo vs Reps */}
                        {exercise.metricType === 'time' && (
                          <Badge variant="secondary" className="bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300">
                            ⏱️ Isométrico
                          </Badge>
                        )}
                        {/* Last weight indicator */}
                        {lastWeight && !isCompleted && (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            <History className="w-3 h-3 mr-1" />
                            Último: {lastWeight.weight}kg × {lastWeight.reps}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="text-lg">{exercise.name}</CardTitle>
                        {/* FASE 3: Media Reference Buttons - Siempre visibles */}
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              if (exercise.imageUrl) {
                                setSelectedMedia({ type: 'image', url: exercise.imageUrl });
                                setMediaDialogOpen(true);
                              } else {
                                toast.info(`No hay imagen de referencia para ${exercise.name}`, { duration: 2000 });
                              }
                            }}
                          >
                            <Image className={`w-4 h-4 ${exercise.imageUrl ? 'text-blue-500' : 'text-slate-500 opacity-50'}`} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              if (exercise.videoUrl) {
                                setSelectedMedia({ type: 'video', url: exercise.videoUrl });
                                setMediaDialogOpen(true);
                              } else {
                                toast.info(`No hay video de referencia para ${exercise.name}`, { duration: 2000 });
                              }
                            }}
                          >
                            <PlayCircle className={`w-4 h-4 ${exercise.videoUrl ? 'text-red-500' : 'text-slate-500 opacity-50'}`} />
                          </Button>
                        </div>
                      </div>
                      {exercise.notes && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                          {exercise.notes}
                        </p>
                      )}
                      {/* Show saved note if exists */}
                      {state?.note && !isExpanded && (
                        <div className="mt-2 flex items-start gap-1 text-sm text-amber-700 dark:text-amber-400">
                          <StickyNote className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span className="italic">{state.note}</span>
                        </div>
                      )}
                    </div>
                    {isSessionActive && (
                      <Button variant="ghost" size="icon">
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Exercise Info */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Series</p>
                      <p className="text-xl font-bold text-slate-900 dark:text-white">{exercise.sets}</p>
                    </div>
                    <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Reps</p>
                      <p className="text-xl font-bold text-slate-900 dark:text-white">{exercise.reps}</p>
                    </div>
                    <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">RIR</p>
                      <p className="text-xl font-bold text-slate-900 dark:text-white">{exercise.rir}</p>
                    </div>
                  </div>

                  {/* Logging Form - Only show when session is active and expanded */}
                  {isSessionActive && isExpanded && (
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-4 mt-4">
                      {/* Use last weight button */}
                      {lastWeight && (
                        <div className="mb-4 flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                          <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                            <History className="w-4 h-4" />
                            <span>
                              Última sesión: <strong>{lastWeight.weight}kg × {lastWeight.reps} reps</strong>
                              <span className="text-blue-500 ml-2">
                                ({new Date(lastWeight.date).toLocaleDateString("es-ES")})
                              </span>
                            </span>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => useLastWeight(exercise.id)}
                            className="text-blue-600 border-blue-300"
                          >
                            Usar peso
                          </Button>
                        </div>
                      )}

                      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                        Registrar Series {exercise.metricType === 'time' && <span className="text-cyan-500 ml-2">(Cronómetro)</span>}
                      </h4>
                      <div className="space-y-3">
                        {state?.logs.map((log, setIndex) => (
                          <div
                            key={setIndex}
                            className={`p-3 rounded-lg ${
                              log.saved
                                ? "bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700"
                                : "bg-slate-50 dark:bg-slate-700/30"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Serie {setIndex + 1}
                              </span>
                              {log.saved ? (
                                <Badge className="bg-green-500 text-white">
                                  <Check className="w-3 h-3 mr-1" />
                                  Guardado
                                </Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveSet(exercise.id, setIndex)}
                                  disabled={logExerciseMutation.isPending || (exercise.metricType === 'time' ? log.duration === 0 : log.reps === 0)}
                                  className="gap-1"
                                >
                                  <Save className="w-3 h-3" />
                                  Guardar
                                </Button>
                              )}
                            </div>
                            
                            {/* Input dinámico: Cronómetro para tiempo, Input para reps */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs text-slate-500 mb-1 block">
                                  {exercise.metricType === 'time' ? 'Tiempo (seg)' : 'Reps'}
                                </Label>
                                <ExerciseInput
                                  metricType={(exercise.metricType as 'reps' | 'time' | 'distance') || 'reps'}
                                  value={exercise.metricType === 'time' ? log.duration : log.reps}
                                  onChange={(val) => {
                                    if (exercise.metricType === 'time') {
                                      handleUpdateLog(exercise.id, setIndex, 'duration', val);
                                    } else {
                                      handleUpdateLog(exercise.id, setIndex, 'reps', val);
                                    }
                                  }}
                                  disabled={log.saved}
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-slate-500 mb-1 block">Peso (kg)</Label>
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  placeholder="0"
                                  value={log.weight === 0 ? "" : log.weight}
                                  onChange={(e) => {
                                    const val = e.target.value === "" ? 0 : Number(e.target.value);
                                    handleUpdateLog(exercise.id, setIndex, "weight", isNaN(val) ? 0 : val);
                                  }}
                                  disabled={log.saved}
                                  className="h-10"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Notes section */}
                      <div className="mt-4">
                        {/* Nota de última sesión */}
                        {lastSessionNotes?.find((n) => n.exerciseId === exercise.id) && (
                          <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1 flex items-center gap-1">
                              <StickyNote className="w-3 h-3" />
                              Nota última sesión:
                            </p>
                            <p className="text-sm text-amber-800 dark:text-amber-300 italic">
                              {lastSessionNotes.find((n) => n.exerciseId === exercise.id)?.note}
                            </p>
                          </div>
                        )}
                        <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-2">
                          <StickyNote className="w-4 h-4" />
                          Notas personales
                        </Label>
                        <Textarea
                          placeholder="Ej: Subir peso próxima vez, dolor en hombro, cambiar agarre..."
                          value={state?.note || ""}
                          onChange={(e) => handleUpdateNote(exercise.id, e.target.value)}
                          className="h-20 resize-none"
                        />
                      </div>

                      {/* Save All Button */}
                      {state?.logs.some((l) => !l.saved && l.reps > 0) && (
                        <div className="mt-4 flex justify-end">
                          <Button
                            onClick={() => handleSaveAllSets(exercise.id)}
                            disabled={logExerciseMutation.isPending}
                            className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600"
                          >
                            <Save className="w-4 h-4" />
                            Guardar Todas las Series
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Info Card */}
        <Card className="mt-8 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Duración Estimada
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Esta sesión de entrenamiento está diseñada para completarse en <strong>60-90 minutos</strong>.
              Respeta los tiempos de descanso indicados para mantener la alta densidad del entrenamiento.
            </p>
          </CardContent>
        </Card>
      </main>

       {/* Rest Timer */}
      {showTimer && <RestTimer onClose={() => setShowTimer(false)} />}
      
      {/* FASE 3: Media Reference Modal */}
      <Dialog open={mediaDialogOpen} onOpenChange={setMediaDialogOpen}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">
              {selectedMedia?.type === 'image' ? 'Referencia de Imagen' : 'Referencia de Video'}
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center">
            {selectedMedia?.type === 'image' ? (
              <img
                src={selectedMedia.url}
                alt="Exercise reference"
                className="max-w-full max-h-[500px] rounded-lg object-contain"
              />
            ) : (
              <iframe
                src={selectedMedia?.url}
                title="Exercise video"
                className="w-full h-[500px] rounded-lg"
                allowFullScreen
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Supplement Checkout Modal */}
      <SupplementCheckoutModal
        isOpen={showSupplementModal}
        onClose={handleSupplementCheckoutComplete}
        sessionId={sessionId || undefined}
        onComplete={handleSupplementCheckoutComplete}
        workoutDayName={currentDay?.dayName || `Día ${dayId}`}
        workoutFocus={currentDay?.focus || ""}
      />
    </div>
  );
}
