import { useState } from "react";
import { trpc } from "../lib/trpc";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export function ComparisonSlider() {
  const [, navigate] = useLocation();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: comparison, isLoading } = trpc.progressLog.getForComparison.useQuery({
    referenceDate: new Date(selectedDate),
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="text-zinc-500 text-center py-12">Cargando comparación...</div>
      </div>
    );
  }

  if (!comparison?.current) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <button
          onClick={() => navigate("/mi-progreso")}
          className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition"
        >
          <ArrowLeft size={20} />
          Volver
        </button>
        <div className="text-zinc-500 p-4 text-center bg-zinc-900 border border-zinc-800 rounded-lg">
          No hay registros suficientes para comparar.
        </div>
      </div>
    );
  }

  const currentWeight = typeof comparison.current.weight === 'string' ? parseFloat(comparison.current.weight) : comparison.current.weight;
  const previousWeight = comparison.previous?.weight ? (typeof comparison.previous.weight === 'string' ? parseFloat(comparison.previous.weight) : comparison.previous.weight) : 0;
  const weightDiff = currentWeight - previousWeight;
  const weightDiffText = weightDiff > 0 ? `+${weightDiff.toFixed(1)}` : `${weightDiff.toFixed(1)}`;
  const weightDiffColor = weightDiff > 0 ? 'text-red-400' : 'text-green-400';

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/mi-progreso")}
            className="text-zinc-600 hover:text-zinc-400 transition p-2"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white">📸 Comparación Antes/Después</h2>
        </div>
      </div>

      {/* Selector de Fecha */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg">
        <label className="block text-zinc-400 text-sm mb-3 font-medium">Selecciona una fecha para comparar</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none [color-scheme:dark]"
        />
      </div>

      {/* Slider de Fotos Frontales */}
      {comparison.current.frontPhoto && comparison.previous?.frontPhoto ? (
        <div className="space-y-3">
          <h3 className="text-white font-bold">Vista Frontal</h3>
          <div className="h-[400px] w-full bg-black rounded-lg overflow-hidden border border-zinc-700">
            <ReactCompareSlider
              itemOne={
                <ReactCompareSliderImage
                  src={comparison.previous.frontPhoto}
                  alt="Antes"
                />
              }
              itemTwo={
                <ReactCompareSliderImage
                  src={comparison.current.frontPhoto}
                  alt="Después"
                />
              }
            />
          </div>
          <div className="flex gap-4 text-sm">
            <div className="flex-1 text-center p-3 bg-zinc-950 border border-zinc-800 rounded">
              <p className="text-zinc-500 text-xs mb-1">ANTERIOR</p>
              <p className="text-white font-bold">{comparison.previous.weight} kg</p>
            </div>
            <div className="flex-1 text-center p-3 bg-zinc-950 border border-blue-900/30 rounded">
              <p className="text-blue-400 text-xs mb-1">ACTUAL</p>
              <p className="text-white font-bold">{comparison.current.weight} kg</p>
            </div>
            <div className="flex-1 text-center p-3 bg-zinc-950 border border-zinc-800 rounded">
              <p className="text-zinc-500 text-xs mb-1">CAMBIO</p>
              <p className={`font-bold ${weightDiffColor}`}>{weightDiffText} kg</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-lg text-center text-zinc-500">
          <p>No hay fotos frontales en los registros seleccionados.</p>
        </div>
      )}

      {/* Slider de Fotos Espalda */}
      {comparison.current.backPhoto && comparison.previous?.backPhoto ? (
        <div className="space-y-3">
          <h3 className="text-white font-bold">Vista Espalda</h3>
          <div className="h-[400px] w-full bg-black rounded-lg overflow-hidden border border-zinc-700">
            <ReactCompareSlider
              itemOne={
                <ReactCompareSliderImage
                  src={comparison.previous.backPhoto}
                  alt="Antes"
                />
              }
              itemTwo={
                <ReactCompareSliderImage
                  src={comparison.current.backPhoto}
                  alt="Después"
                />
              }
            />
          </div>
        </div>
      ) : null}

      {/* Slider de Fotos Lateral */}
      {comparison.current.sidePhoto && comparison.previous?.sidePhoto ? (
        <div className="space-y-3">
          <h3 className="text-white font-bold">Vista Lateral</h3>
          <div className="h-[400px] w-full bg-black rounded-lg overflow-hidden border border-zinc-700">
            <ReactCompareSlider
              itemOne={
                <ReactCompareSliderImage
                  src={comparison.previous.sidePhoto}
                  alt="Antes"
                />
              }
              itemTwo={
                <ReactCompareSliderImage
                  src={comparison.current.sidePhoto}
                  alt="Después"
                />
              }
            />
          </div>
        </div>
      ) : null}

      {/* Notas */}
      {(comparison.current.notes || comparison.previous?.notes) && (
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg space-y-2">
          <h3 className="text-white font-bold text-sm">Notas</h3>
          {comparison.previous?.notes && (
            <div className="text-sm">
              <p className="text-zinc-500 text-xs mb-1">Anterior:</p>
              <p className="text-zinc-300 italic">"{comparison.previous.notes}"</p>
            </div>
          )}
          {comparison.current.notes && (
            <div className="text-sm">
              <p className="text-zinc-500 text-xs mb-1">Actual:</p>
              <p className="text-zinc-300 italic">"{comparison.current.notes}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
