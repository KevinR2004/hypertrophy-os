import { useEffect, useState } from "react";
import Confetti from "react-confetti";
import { playSuccessSound } from "@/utils/sounds";

interface SetCompletionCelebrationProps {
  weight: number;
  reps: number;
  previousWeight?: number;
  onClose: () => void;
}

export function SetCompletionCelebration({
  weight,
  reps,
  previousWeight,
  onClose,
}: SetCompletionCelebrationProps) {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // Ajustar confeti si cambia el tamaño de ventana
  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Efecto al montar: Sonido y Auto-cierre
  useEffect(() => {
    playSuccessSound();
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const getMessage = () => {
    // Lógica de Sobrecarga Progresiva
    if (previousWeight && weight > previousWeight) {
      return (
        <>
          <span className="block text-4xl mb-2">🚀</span>
          <span className="text-2xl font-bold text-white">
            ¡Sobrecarga Progresiva!
          </span>
          <span className="block text-sm font-normal text-green-400 mt-2">
            Has subido +{(weight - previousWeight).toFixed(1)}kg
          </span>
        </>
      );
    }

    // Lógica de Volumen Alto
    if (reps >= 12) {
      return (
        <>
          <span className="block text-4xl mb-2">🔥</span>
          <span className="text-2xl font-bold text-white">
            ¡Excelente Resistencia!
          </span>
        </>
      );
    }

    // Mensaje Default
    return (
      <>
        <span className="block text-4xl mb-2">💪</span>
        <span className="text-2xl font-bold text-white">¡Serie Completada!</span>
      </>
    );
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[100] bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <Confetti
        width={windowSize.width}
        height={windowSize.height}
        recycle={false}
        numberOfPieces={200}
      />
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-8 rounded-2xl shadow-2xl text-center max-w-sm mx-4 transform transition-all scale-100">
        <div className="mb-6">{getMessage()}</div>

        <div className="bg-slate-950 rounded-lg p-4 mb-6 border border-slate-700">
          <p className="text-slate-200 text-lg font-mono">
            {weight}kg <span className="text-slate-500">x</span> {reps} reps
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold rounded-lg transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          Siguiente Set ➔
        </button>
      </div>
    </div>
  );
}
