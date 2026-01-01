import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Pill, AlertTriangle, Check, Package } from "lucide-react";

interface SupplementCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId?: number;
  onComplete?: () => void;
  // Datos para sincronizar con Notion
  workoutDayName?: string;
  workoutFocus?: string;
}

interface SupplementItem {
  id: number;
  name: string;
  brand: string | null;
  defaultDose: string;
  currentUnits: number;
  unitType: string;
  lowStockAlert: number;
  checked: boolean;
  customDose: number;
}

export function SupplementCheckoutModal({ 
  isOpen, 
  onClose, 
  sessionId,
  onComplete,
  workoutDayName,
  workoutFocus,
}: SupplementCheckoutModalProps) {
  const [supplements, setSupplements] = useState<SupplementItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch workout_end supplements
  const { data: workoutSupps, isLoading } = trpc.supplements.getByTrigger.useQuery(
    { trigger: "workout_end" },
    { enabled: isOpen }
  );

  // Batch log mutation
  const batchLogMutation = trpc.supplements.batchLogConsumption.useMutation({
    onSuccess: (data) => {
      toast.success("Suplementos registrados", {
        description: `${data.results.length} suplementos descontados del inventario.`,
      });
      // Sincronizar con Notion después de registrar suplementos
      if (workoutDayName && workoutFocus && sessionId) {
        syncToNotionMutation.mutate({
          sessionId,
          dayName: workoutDayName,
          focus: workoutFocus,
          fecha: new Date(),
        });
      } else {
        onComplete?.();
        onClose();
      }
    },
    onError: () => {
      toast.error("Error", {
        description: "No se pudieron registrar los suplementos.",
      });
      setIsSubmitting(false);
    },
  });

  // Notion sync mutation
  const syncToNotionMutation = trpc.notion.syncSession.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success("📝 Sincronizado con Notion", {
          description: "Tu entrenamiento se registró en el Panel de Control.",
        });
      } else {
        toast.warning("Notion", {
          description: result.error || "No se pudo sincronizar con Notion.",
        });
      }
      onComplete?.();
      onClose();
    },
    onError: () => {
      toast.warning("Notion", {
        description: "Error al sincronizar con Notion. Los suplementos sí se registraron.",
      });
      onComplete?.();
      onClose();
    },
  });

  // Initialize supplements when data loads
  useEffect(() => {
    if (workoutSupps) {
      setSupplements(
        workoutSupps.map((supp) => ({
          id: supp.id,
          name: supp.name,
          brand: supp.brand,
          defaultDose: supp.defaultDose,
          currentUnits: supp.currentUnits,
          unitType: supp.unitType,
          lowStockAlert: supp.lowStockAlert,
          // Pre-check if defaultDose > 0 (Caffeine has 0 by default)
          checked: parseFloat(supp.defaultDose) > 0,
          customDose: parseFloat(supp.defaultDose),
        }))
      );
    }
  }, [workoutSupps]);

  const handleToggle = (suppId: number) => {
    setSupplements((prev) =>
      prev.map((s) =>
        s.id === suppId ? { ...s, checked: !s.checked } : s
      )
    );
  };

  const handleDoseChange = (suppId: number, value: string) => {
    const numValue = parseFloat(value) || 0;
    setSupplements((prev) =>
      prev.map((s) =>
        s.id === suppId ? { ...s, customDose: numValue } : s
      )
    );
  };

  const handleSubmit = () => {
    const itemsToLog = supplements
      .filter((s) => s.checked && s.customDose > 0)
      .map((s) => ({
        supplementId: s.id,
        doseConsumed: s.customDose,
      }));

    if (itemsToLog.length === 0) {
      toast.info("Sin suplementos", {
        description: "No seleccionaste ningún suplemento para registrar.",
      });
      onClose();
      return;
    }

    setIsSubmitting(true);
    batchLogMutation.mutate({
      items: itemsToLog,
      triggerType: "workout_end",
      sessionId,
    });
  };

  const handleSkip = () => {
    // Aún si omite suplementos, sincronizar con Notion
    if (workoutDayName && workoutFocus && sessionId) {
      setIsSubmitting(true);
      syncToNotionMutation.mutate({
        sessionId,
        dayName: workoutDayName,
        focus: workoutFocus,
        fecha: new Date(),
      });
    } else {
      toast.info("Checkout omitido", {
        description: "No se registraron suplementos.",
      });
      onClose();
    }
  };

  const checkedCount = supplements.filter((s) => s.checked).length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Pill className="w-6 h-6 text-cyan-400" />
            Checkout de Suplementos
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            ¡Buen entrenamiento! Confirma qué suplementos tomaste.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-slate-400">
            Cargando suplementos...
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto py-2">
            {supplements.map((supp) => {
              const isLowStock = supp.currentUnits <= supp.lowStockAlert;
              const willRunOut = supp.checked && supp.customDose > supp.currentUnits;

              return (
                <div
                  key={supp.id}
                  className={`p-4 rounded-lg border transition-all ${
                    supp.checked
                      ? "bg-cyan-900/30 border-cyan-500/50"
                      : "bg-slate-700/50 border-slate-600"
                  } ${willRunOut ? "border-red-500/50 bg-red-900/20" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={`supp-${supp.id}`}
                      checked={supp.checked}
                      onCheckedChange={() => handleToggle(supp.id)}
                      className="mt-1 border-slate-500 data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor={`supp-${supp.id}`}
                        className="font-medium text-white cursor-pointer"
                      >
                        {supp.name}
                      </label>
                      {supp.brand && (
                        <p className="text-xs text-slate-400">{supp.brand}</p>
                      )}
                      
                      {/* Stock info */}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">
                          Stock: {supp.currentUnits} {supp.unitType}
                        </span>
                        {isLowStock && (
                          <Badge variant="destructive" className="text-xs py-0">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Bajo
                          </Badge>
                        )}
                      </div>

                      {/* Dose input (only when checked) */}
                      {supp.checked && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-slate-400">Dosis:</span>
                          <Input
                            type="number"
                            value={supp.customDose}
                            onChange={(e) => handleDoseChange(supp.id, e.target.value)}
                            className="w-20 h-8 text-center bg-slate-700 border-cyan-500/50 text-white"
                            min="0"
                            step="0.5"
                          />
                          <span className="text-sm text-slate-400">{supp.unitType}</span>
                        </div>
                      )}

                      {/* Warning if will run out */}
                      {willRunOut && (
                        <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          No hay suficiente stock
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {supplements.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No tienes suplementos configurados para post-entreno</p>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="flex gap-2 sm:gap-2">
          <Button
            variant="ghost"
            onClick={handleSkip}
            className="text-slate-400 hover:text-white hover:bg-slate-700"
            disabled={isSubmitting}
          >
            Omitir
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || isLoading}
            className="bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 text-white gap-2"
          >
            {isSubmitting ? (
              "Guardando..."
            ) : (
              <>
                <Check className="w-4 h-4" />
                Confirmar ({checkedCount})
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
