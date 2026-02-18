import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { ArrowLeft, Pill, AlertTriangle, Package, Pencil, Check, X, History, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

export default function Supplements() {
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  // Fetch supplements from DB
  const { data: supplements, isLoading, refetch } = trpc.supplements.getAll.useQuery();
  const { data: lowStockSupps } = trpc.supplements.getLowStock.useQuery();
  const { data: history } = trpc.supplements.getHistory.useQuery({ limit: 20 });

  // Mutation for updating stock
  const updateStockMutation = trpc.supplements.updateStock.useMutation({
    onSuccess: () => {
      refetch();
      setEditingId(null);
      toast.success("Stock actualizado", {
        description: "La cantidad ha sido actualizada correctamente.",
      });
    },
    onError: () => {
      toast.error("Error", {
        description: "No se pudo actualizar el stock.",
      });
    },
  });

  const handleEditClick = (suppId: number, currentUnits: number) => {
    setEditingId(suppId);
    setEditValue(currentUnits.toString());
  };

  const handleSaveEdit = (suppId: number) => {
    const newValue = parseInt(editValue);
    if (isNaN(newValue) || newValue < 0) {
      toast.error("Valor inválido", {
        description: "Ingresa un número válido mayor o igual a 0.",
      });
      return;
    }
    updateStockMutation.mutate({ supplementId: suppId, newCurrentUnits: newValue });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  // Group supplements by category
  const groupedSupplements = supplements?.reduce((acc, supp) => {
    const category = supp.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(supp);
    return acc;
  }, {} as Record<string, typeof supplements>);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Pre-Workout": return "from-orange-500 to-red-500";
      case "Post-Workout": return "from-blue-500 to-cyan-500";
      case "General Health": return "from-green-500 to-emerald-500";
      case "Sleep": return "from-purple-500 to-indigo-500";
      case "Stimulant": return "from-yellow-500 to-amber-500";
      default: return "from-gray-500 to-slate-500";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Pre-Workout": return "🔥";
      case "Post-Workout": return "💪";
      case "General Health": return "🌿";
      case "Sleep": return "🌙";
      case "Stimulant": return "⚡";
      default: return "💊";
    }
  };

  const getStockStatus = (current: number, total: number, lowAlert: number) => {
    const percentage = (current / total) * 100;
    if (current <= lowAlert) return { color: "bg-red-500", text: "Stock Bajo", badge: "destructive" as const };
    if (percentage <= 30) return { color: "bg-orange-500", text: "Bajo", badge: "secondary" as const };
    if (percentage <= 60) return { color: "bg-yellow-500", text: "Medio", badge: "secondary" as const };
    return { color: "bg-green-500", text: "OK", badge: "default" as const };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Cargando suplementos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-cyan-500/30 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="hover:bg-slate-700 text-cyan-400">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent">
                  Mi Inventario de Suplementos
                </h1>
                <p className="text-sm text-slate-400">
                  Control de stock con ajuste manual
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="gap-2 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20"
              onClick={() => setShowHistoryModal(true)}
            >
              <History className="w-4 h-4" />
              Historial
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Low Stock Alerts */}
        {lowStockSupps && lowStockSupps.length > 0 && (
          <Card className="mb-8 bg-red-900/20 border-red-500/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                Alertas de Stock Bajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lowStockSupps.map((supp) => (
                  <Badge key={supp.id} variant="destructive" className="text-sm py-1 px-3">
                    {supp.name}: {supp.currentUnits} {supp.unitType} restantes
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Supplements by Category */}
        {groupedSupplements && Object.entries(groupedSupplements).map(([category, supps]) => (
          <div key={category} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{getCategoryIcon(category)}</span>
              <h2 className="text-xl font-bold text-white">{category}</h2>
              <Badge variant="outline" className="border-slate-600 text-slate-400">
                {supps?.length} productos
              </Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {supps?.map((supp) => {
                const stockStatus = getStockStatus(supp.currentUnits, supp.totalUnits, supp.lowStockAlert);
                const percentage = Math.round((supp.currentUnits / supp.totalUnits) * 100);
                const isEditing = editingId === supp.id;

                return (
                  <Card 
                    key={supp.id} 
                    className={`bg-slate-800/50 border-slate-700 hover:border-cyan-500/50 transition-all ${
                      supp.currentUnits <= supp.lowStockAlert ? "border-red-500/50 bg-red-900/10" : ""
                    }`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg text-white">{supp.name}</CardTitle>
                          <CardDescription className="text-slate-400">{supp.brand}</CardDescription>
                        </div>
                        <Badge variant={stockStatus.badge} className="ml-2">
                          {stockStatus.text}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* Stock Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-400">Stock</span>
                          <span className="text-white font-mono">
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-20 h-7 text-right bg-slate-700 border-cyan-500 text-white"
                                  min="0"
                                  max={supp.totalUnits}
                                />
                                <span className="text-slate-400">/ {supp.totalUnits}</span>
                              </div>
                            ) : (
                              `${supp.currentUnits} / ${supp.totalUnits} ${supp.unitType}`
                            )}
                          </span>
                        </div>
                        <Progress 
                          value={percentage} 
                          className={`h-3 ${stockStatus.color}`}
                        />
                        <p className="text-xs text-slate-500 mt-1 text-right">{percentage}%</p>
                      </div>

                      {/* Dose Info */}
                      <div className="flex items-center justify-between text-sm mb-4">
                        <span className="text-slate-400">Dosis por uso:</span>
                        <span className="text-cyan-400 font-semibold">
                          {Number(supp.defaultDose).toFixed(2)} {supp.unitType}
                        </span>
                      </div>

                      {/* Trigger Badge */}
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            supp.trigger === "workout_end" 
                              ? "border-orange-500/50 text-orange-400" 
                              : "border-green-500/50 text-green-400"
                          }`}
                        >
                          {supp.trigger === "workout_end" ? "🏋️ Post-Entreno" : "📅 Diario"}
                        </Badge>

                        {/* Edit Button */}
                        {isEditing ? (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-green-400 hover:bg-green-500/20"
                              onClick={() => handleSaveEdit(supp.id)}
                              disabled={updateStockMutation.isPending}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-red-400 hover:bg-red-500/20"
                              onClick={handleCancelEdit}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 gap-1 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/20"
                            onClick={() => handleEditClick(supp.id, supp.currentUnits)}
                          >
                            <Pencil className="w-3 h-3" />
                            Ajustar
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}

        {/* Info Card Colapsable */}
        <div className="mt-8 flex justify-center">
          <div className="w-full max-w-2xl">
            <Card className="bg-cyan-900/20 border-cyan-500/30">
              <CardHeader 
                className="cursor-pointer" 
                onClick={() => setShowInfo(!showInfo)}
              >
                <CardTitle className="text-lg flex items-center justify-between text-cyan-400">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    ¿Cómo funciona?
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    {showInfo ? "−" : "+"}
                  </Button>
                </CardTitle>
              </CardHeader>
              {showInfo && (
                <CardContent className="space-y-3 text-sm text-slate-300">
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400">1.</span>
                    <p>
                      <strong>Sin resta automática:</strong> Al finalizar tu entrenamiento, aparecerá una ventana 
                      donde confirmas qué suplementos tomaste. Solo entonces se resta del inventario.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400">2.</span>
                    <p>
                      <strong>Ajuste manual:</strong> Usa el botón <Pencil className="w-3 h-3 inline" /> para 
                      corregir la cantidad si calculaste mal o se derramó producto.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400">3.</span>
                    <p>
                      <strong>Alertas de stock:</strong> Cuando un producto llegue al nivel de alerta, 
                      aparecerá en rojo para que sepas que debes reabastecerte.
                    </p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </main>

      {/* History Modal */}
      <Dialog open={showHistoryModal} onOpenChange={setShowHistoryModal}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-cyan-400" />
              Historial de Consumo
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Últimos 20 registros de consumo
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[400px] overflow-y-auto space-y-2">
            {history && history.length > 0 ? (
              history.map((log) => (
                <div 
                  key={log.id} 
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-white">{log.supplementName}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(log.consumedAt).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-cyan-400 font-mono">
                      -{parseFloat(log.doseConsumed)} {log.unitType}
                    </p>
                    <Badge variant="outline" className="text-xs border-slate-600">
                      {log.triggerType === "workout_end" ? "Post-Entreno" : 
                       log.triggerType === "daily_dashboard" ? "Diario" : "Manual"}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400">
                <TrendingDown className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay registros de consumo aún</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowHistoryModal(false)}
              className="border-slate-600 text-slate-300"
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
