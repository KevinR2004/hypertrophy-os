import { useState } from "react";
import { trpc } from "../lib/trpc";

export function ProgressTracker() {
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [chest, setChest] = useState("");
  const [arms, setArms] = useState("");
  const [legs, setLegs] = useState("");
  const [notes, setNotes] = useState("");

  // 1. Conexión para LEER datos (tRPC Query)
  const { data: logs, refetch } = trpc.progressLog.getHistory.useQuery();

  // 2. Conexión para GUARDAR datos (tRPC Mutation)
  const mutation = trpc.progressLog.create.useMutation({
    onSuccess: () => {
      alert("¡Registro guardado! 💪");
      setWeight("");
      setWaist("");
      setChest("");
      setArms("");
      setLegs("");
      setNotes("");
      refetch(); // Recarga la lista automáticamente
    },
    onError: (err) => {
      alert("Error: " + err.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    mutation.mutate({
      weight: parseFloat(weight),
      waist: waist ? parseFloat(waist) : undefined,
      chest: chest ? parseFloat(chest) : undefined,
      arms: arms ? parseFloat(arms) : undefined,
      legs: legs ? parseFloat(legs) : undefined,
      notes: notes,
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-8">
      
      {/* TARJETA DE REGISTRO */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-white mb-6">Nuevo Check-in</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Peso (kg)</label>
              <input
                type="number" step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none"
                placeholder="00.0"
                required
              />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Cintura (cm)</label>
              <input
                type="number" step="0.1"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none"
                placeholder="Opcional"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Pecho (cm)</label>
              <input
                type="number" step="0.1"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none"
                placeholder="Opcional"
              />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Brazos (cm)</label>
              <input
                type="number" step="0.1"
                value={arms}
                onChange={(e) => setArms(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none"
                placeholder="Opcional"
              />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Piernas (cm)</label>
              <input
                type="number" step="0.1"
                value={legs}
                onChange={(e) => setLegs(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none"
                placeholder="Opcional"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-400 text-sm mb-1">Notas</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none h-20"
              placeholder="¿Cómo te sentiste hoy?"
            />
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded transition-colors disabled:opacity-50"
          >
            {mutation.isPending ? "Guardando..." : "REGISTRAR PROGRESO"}
          </button>
        </form>
      </div>

      {/* LISTA DE HISTORIAL */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Historial Reciente</h3>
        {logs && logs.length > 0 ? (
          logs.map((log) => (
            <div key={log.id} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-white font-bold text-lg">{log.weight} kg</div>
                  <div className="text-zinc-500 text-sm">
                    {new Date(log.date).toLocaleDateString()}
                  </div>
                  {(log.waist || log.chest || log.arms || log.legs) && (
                    <div className="text-zinc-400 text-sm mt-2 space-y-1">
                      {log.waist && <div>Cintura: {log.waist} cm</div>}
                      {log.chest && <div>Pecho: {log.chest} cm</div>}
                      {log.arms && <div>Brazos: {log.arms} cm</div>}
                      {log.legs && <div>Piernas: {log.legs} cm</div>}
                    </div>
                  )}
                </div>
                {log.notes && (
                  <div className="text-zinc-400 text-sm italic max-w-[200px]">
                    "{log.notes}"
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-zinc-500 text-center">No hay registros aún. ¡Empieza hoy!</p>
        )}
      </div>
    </div>
  );
}
