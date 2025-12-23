import { trpc } from "../lib/trpc";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export function ProgressDashboard() {
  const [, navigate] = useLocation();
  const { data: analyticsData, isLoading } = trpc.progressLog.getAnalytics.useQuery();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="text-zinc-500 text-center py-12 animate-pulse">Cargando análisis...</div>
      </div>
    );
  }

  if (!analyticsData?.logs || analyticsData.logs.length === 0) {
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
          No hay datos suficientes para mostrar gráficos. Registra más check-ins para ver análisis.
        </div>
      </div>
    );
  }

  const { logs, stats } = analyticsData;

  // Preparar datos para el gráfico
  const chartData = logs.map((log) => ({
    date: new Date(log.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    weight: log.weight,
  }));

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
          <h2 className="text-2xl font-bold text-white">📈 Dashboard Estadístico</h2>
        </div>
      </div>

      {/* Tarjetas de Estadísticas */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="bg-zinc-900 p-4 rounded-lg border border-zinc-800">
          <p className="text-zinc-400 text-sm mb-2">Registros</p>
          <p className="text-3xl font-bold text-white">{stats.totalRecords}</p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border border-zinc-800">
          <p className="text-zinc-400 text-sm mb-2">Cambio Total</p>
          <p className={`text-3xl font-bold ${stats.weightChange <= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {stats.weightChange > 0 ? '+' : ''}{stats.weightChange.toFixed(1)} kg
          </p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border border-zinc-800">
          <p className="text-zinc-400 text-sm mb-2">Promedio</p>
          <p className="text-3xl font-bold text-white">{stats.averageWeight.toFixed(1)} kg</p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border border-zinc-800">
          <p className="text-zinc-400 text-sm mb-2">Rango</p>
          <p className="text-sm text-zinc-300">
            <span className="text-blue-400 font-bold">{stats.minWeight.toFixed(1)}</span>
            {' - '}
            <span className="text-red-400 font-bold">{stats.maxWeight.toFixed(1)}</span>
          </p>
        </div>
      </div>

      {/* Gráfico de Tendencia */}
      <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
        <h3 className="text-white font-bold mb-4 text-lg">Tendencia de Peso</h3>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#666" 
                fontSize={12}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="#666" 
                fontSize={12}
                domain={['dataMin - 1', 'dataMax + 1']}
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#18181b', 
                  border: '1px solid #3f3f46',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value: any) => [`${value.toFixed(1)} kg`, 'Peso']}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="weight" 
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4, fill: '#3b82f6' }}
                activeDot={{ r: 6 }}
                name="Peso"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Resumen de Progreso */}
      <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30 p-6 rounded-lg">
        <h3 className="text-white font-bold mb-3">📊 Resumen</h3>
        <div className="space-y-2 text-sm text-zinc-300">
          <p>
            Has registrado <span className="font-bold text-white">{stats.totalRecords}</span> check-ins de progreso.
          </p>
          {stats.weightChange !== 0 && (
            <p>
              Tu peso ha {stats.weightChange > 0 ? 'aumentado' : 'disminuido'} en total <span className={`font-bold ${stats.weightChange > 0 ? 'text-red-400' : 'text-green-400'}`}>{Math.abs(stats.weightChange).toFixed(1)} kg</span>.
            </p>
          )}
          <p>
            Tu peso promedio es de <span className="font-bold text-white">{stats.averageWeight.toFixed(1)} kg</span>.
          </p>
          <p>
            Rango de peso: <span className="font-bold text-white">{stats.minWeight.toFixed(1)} - {stats.maxWeight.toFixed(1)} kg</span>.
          </p>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg text-sm text-zinc-400">
        <p className="mb-2">💡 <span className="font-bold">Consejo:</span> Registra tu progreso regularmente para obtener análisis más precisos.</p>
        <p>Combina este dashboard con la comparación visual para ver tu transformación física.</p>
      </div>
    </div>
  );
}
