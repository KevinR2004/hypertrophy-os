import { useState } from "react";
import { trpc } from "../lib/trpc";
import imageCompression from 'browser-image-compression';
import { Eye, EyeOff, Trash2 } from "lucide-react";

// Función auxiliar para convertir archivo a Base64
const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

// Función para obtener la fecha máxima (hoy)
const getTodayString = () => new Date().toISOString().split('T')[0];

// Función para obtener la fecha mínima (2 años atrás)
const getTwoYearsAgoString = () => {
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  return twoYearsAgo.toISOString().split('T')[0];
};

export function ProgressTracker() {
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [chest, setChest] = useState("");
  const [arms, setArms] = useState("");
  const [legs, setLegs] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(getTodayString());
  
  // Estado de Privacidad (Blur)
  const [isPrivate, setIsPrivate] = useState(true);

  // Estados para las fotos
  const [frontPhoto, setFrontPhoto] = useState<string | null>(null);
  const [backPhoto, setBackPhoto] = useState<string | null>(null);
  const [sidePhoto, setSidePhoto] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  // useInfiniteQuery para historial
  const { 
    data, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage,
  } = trpc.progressLog.getHistory.useInfiniteQuery(
    { limit: 5 },
    { getNextPageParam: (lastPage) => lastPage.nextCursor }
  );

  // Conexión para GUARDAR datos
  const utils = trpc.useUtils();
  const mutation = trpc.progressLog.create.useMutation({
    onSuccess: () => {
      alert("¡Registro guardado! 📸");
      setWeight("");
      setWaist("");
      setChest("");
      setArms("");
      setLegs("");
      setNotes("");
      setDate(getTodayString());
      setFrontPhoto(null);
      setBackPhoto(null);
      setSidePhoto(null);
      utils.progressLog.getHistory.invalidate();
    },
    onError: (err) => {
      alert("Error: " + err.message);
    }
  });

  // Mutación para BORRAR
  const deleteMutation = trpc.progressLog.delete.useMutation({
    onSuccess: () => {
      utils.progressLog.getHistory.invalidate();
    },
    onError: (err) => {
      alert("Error al borrar: " + err.message);
    }
  });

  const handleDelete = (id: number) => {
    if (confirm("¿Estás seguro de que quieres borrar este registro?")) {
      deleteMutation.mutate({ id });
    }
  };

  // LÓGICA DE COMPRESIÓN
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, setPhoto: (s: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);

    try {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(file, options);
      const base64 = await convertToBase64(compressedFile);
      setPhoto(base64);
    } catch (error) {
      console.error(error);
      alert("Error al comprimir la imagen");
    } finally {
      setIsCompressing(false);
    }
  };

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
      frontPhoto: frontPhoto || undefined,
      backPhoto: backPhoto || undefined,
      sidePhoto: sidePhoto || undefined,
      date: new Date(date),
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-8">
      
      {/* HEADER con Toggle de Privacidad */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Mi Progreso</h2>
        <button 
          onClick={() => setIsPrivate(!isPrivate)}
          className="flex items-center gap-2 text-sm bg-zinc-800 px-3 py-2 rounded-full text-zinc-300 hover:bg-zinc-700 transition"
        >
          {isPrivate ? (
            <>
              <EyeOff size={16} />
              <span>Modo Discreto: ON</span>
            </>
          ) : (
            <>
              <Eye size={16} />
              <span>Modo Discreto: OFF</span>
            </>
          )}
        </button>
      </div>

      {/* TARJETA DE REGISTRO */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4">Nuevo Check-in</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* SELECTOR DE FECHA */}
          <div>
            <label className="block text-zinc-400 text-sm mb-1">📅 Fecha</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={getTwoYearsAgoString()}
              max={getTodayString()}
              className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 focus:border-blue-500 outline-none [color-scheme:dark]"
              required
            />
            <p className="text-xs text-zinc-500 mt-1">Puedes registrar progreso de hasta 2 años atrás</p>
          </div>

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

          {/* SECCIÓN DE FOTOS */}
          <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-zinc-400 text-sm font-medium">📸 Fotos de Progreso (Opcional)</p>
              {isCompressing && (
                <span className="text-blue-400 text-xs animate-pulse flex items-center gap-1">
                  <span className="inline-block w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                  Comprimiendo...
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              {/* Foto Frontal */}
              <div>
                <label className="block text-xs text-zinc-500 mb-2">Frente</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handlePhotoUpload(e, setFrontPhoto)}
                  className="text-xs text-zinc-400 file:mr-2 file:py-2 file:px-4 file:rounded-full file:bg-zinc-800 file:text-white file:border-0 hover:file:bg-zinc-700 cursor-pointer"
                  disabled={isCompressing}
                />
                {frontPhoto && (
                  <img 
                    src={frontPhoto} 
                    alt="Frente" 
                    className="mt-2 h-20 w-full object-cover rounded border border-zinc-700"
                  />
                )}
              </div>

              {/* Foto Espalda */}
              <div>
                <label className="block text-xs text-zinc-500 mb-2">Espalda</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handlePhotoUpload(e, setBackPhoto)}
                  className="text-xs text-zinc-400 file:mr-2 file:py-2 file:px-4 file:rounded-full file:bg-zinc-800 file:text-white file:border-0 hover:file:bg-zinc-700 cursor-pointer"
                  disabled={isCompressing}
                />
                {backPhoto && (
                  <img 
                    src={backPhoto} 
                    alt="Espalda" 
                    className="mt-2 h-20 w-full object-cover rounded border border-zinc-700"
                  />
                )}
              </div>

              {/* Foto Lateral */}
              <div>
                <label className="block text-xs text-zinc-500 mb-2">Lateral</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handlePhotoUpload(e, setSidePhoto)}
                  className="text-xs text-zinc-400 file:mr-2 file:py-2 file:px-4 file:rounded-full file:bg-zinc-800 file:text-white file:border-0 hover:file:bg-zinc-700 cursor-pointer"
                  disabled={isCompressing}
                />
                {sidePhoto && (
                  <img 
                    src={sidePhoto} 
                    alt="Lateral" 
                    className="mt-2 h-20 w-full object-cover rounded border border-zinc-700"
                  />
                )}
              </div>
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
            disabled={mutation.isPending || isCompressing}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded transition-colors disabled:opacity-50"
          >
            {isCompressing ? "Procesando imágenes..." : mutation.isPending ? "Guardando..." : "REGISTRAR PROGRESO"}
          </button>
        </form>
      </div>

      {/* LISTA DE HISTORIAL */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Historial Reciente</h3>
        
        {data?.pages && data.pages.length > 0 ? (
          <>
            {data.pages.map((page, pageIndex) => (
              <div key={pageIndex} className="space-y-4">
                {page.items.map((log) => (
                  <div key={log.id} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-lg relative">
                    {/* Botón Borrar */}
                    <button
                      onClick={() => handleDelete(log.id)}
                      disabled={deleteMutation.isPending}
                      className="absolute top-4 right-4 text-zinc-600 hover:text-red-500 transition-colors p-2 disabled:opacity-50"
                      title="Borrar registro"
                    >
                      <Trash2 size={18} />
                    </button>

                    <div className="flex justify-between items-start mb-3 pr-10">
                      <div>
                        <div className="text-white font-bold text-lg">{log.weight} kg</div>
                        <div className="text-zinc-500 text-sm">
                          {new Date(log.date).toLocaleDateString('es-ES', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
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

                    {/* Galería de Fotos con Modo Privacidad */}
                    {(log.frontPhoto || log.backPhoto || log.sidePhoto) && (
                      <div className="mt-3">
                        <div 
                          className={`flex gap-2 flex-wrap transition-all duration-300 ${
                            isPrivate ? 'blur-lg hover:blur-none cursor-pointer' : ''
                          }`}
                        >
                          {log.frontPhoto && (
                            <div className="relative">
                              <img 
                                src={log.frontPhoto} 
                                alt="Frente" 
                                className="h-24 w-20 object-cover rounded border border-zinc-700"
                              />
                              <span className="absolute bottom-1 left-1 bg-black/70 text-[10px] text-white px-1 rounded">Frente</span>
                            </div>
                          )}
                          {log.backPhoto && (
                            <div className="relative">
                              <img 
                                src={log.backPhoto} 
                                alt="Espalda" 
                                className="h-24 w-20 object-cover rounded border border-zinc-700"
                              />
                              <span className="absolute bottom-1 left-1 bg-black/70 text-[10px] text-white px-1 rounded">Espalda</span>
                            </div>
                          )}
                          {log.sidePhoto && (
                            <div className="relative">
                              <img 
                                src={log.sidePhoto} 
                                alt="Lateral" 
                                className="h-24 w-20 object-cover rounded border border-zinc-700"
                              />
                              <span className="absolute bottom-1 left-1 bg-black/70 text-[10px] text-white px-1 rounded">Lateral</span>
                            </div>
                          )}
                        </div>
                        {isPrivate && (
                          <p className="text-center text-xs text-zinc-600 mt-2">(Pasa el mouse para ver)</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {/* Botón "Cargar Más" */}
            {hasNextPage && (
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="w-full py-3 bg-zinc-800 text-zinc-300 rounded hover:bg-zinc-700 transition text-sm font-medium"
              >
                {isFetchingNextPage ? "Cargando..." : "Ver registros anteriores"}
              </button>
            )}
            
            {!hasNextPage && data.pages[0]?.items.length !== 0 && (
              <p className="text-center text-zinc-600 text-xs py-4">No hay más registros.</p>
            )}
          </>
        ) : (
          <p className="text-zinc-500 text-center">No hay registros aún. ¡Empieza hoy!</p>
        )}
      </div>
    </div>
  );
}
