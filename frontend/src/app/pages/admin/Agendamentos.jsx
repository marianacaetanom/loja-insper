import {
  readHours,
  saveHours,
  validDay,
  formatHours,
} from "../../../data/storeHours";
import { useState } from "react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { X, Edit2, Save } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { HeaderAdmin } from "../../components/layout/HeaderAdmin";
import { CancellationModal } from "../../components/admin/CancellationModal";
import {
  cancelReservation,
  getAdminReservations,
} from "../../../data/reservas";

export default function Agendamentos() {
  const [reservationList, setReservationList] = useState(getAdminReservations);

  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const handleOpenCancelModal = (reservation) => {
    setSelectedReservation(reservation);
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = (reservation) => {
    cancelReservation(reservation.id);
    setReservationList((currentList) =>
      currentList.filter((res) => res.id !== reservation.id),
    );
    setIsCancelModalOpen(false);
    setSelectedReservation(null);
  };

  const [schedule, setSchedule] = useState(readHours);
  const [scheduleError, setScheduleError] = useState("");

  const handleSaveHours = () => {
    const invalid = schedule.find((day) => !validDay(day));
    if (invalid) {
      setScheduleError(
        "Confira os horários de " +
          invalid.day.toLowerCase() +
          ". Os períodos devem estar completos, em ordem e sem sobreposição.",
      );
      return;
    }
    try {
      saveHours(schedule);
      setScheduleError("");
      setIsEditingSchedule(false);
    } catch {
      setScheduleError("Não foi possível salvar os horários neste navegador.");
    }
  };

  const handleScheduleChange = (index, field, value) => {
    setScheduleError("");
    const newSchedule = [...schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setSchedule(newSchedule);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent">
      <HeaderAdmin userName="Admin" />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Gestão de Reservas
          </h1>
          <p className="text-muted-foreground">
            Gerencie os agendamentos e horários de funcionamento
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="min-w-0 lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-xl font-bold text-foreground mb-6">
                Lista de Reservas
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-border">
                      <th className="text-left py-3 px-4 font-semibold text-foreground">
                        Usuário
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">
                        Produto
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">
                        Data e Horário
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservationList.map((reservation) => (
                      <tr
                        key={reservation.id}
                        className="border-b border-border hover:bg-accent transition-colors"
                      >
                        <td className="py-4 px-4 text-foreground font-medium">
                          {reservation.userName}
                        </td>
                        <td className="py-4 px-4 text-foreground">
                          {reservation.product}
                        </td>
                        <td className="py-4 px-4 text-muted-foreground">
                          {reservation.pickupDate} às {reservation.pickupTime}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenCancelModal(reservation)}
                            className="gap-1.5 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <X className="w-4 h-4" />
                            Cancelar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <div>
            <Card className="p-6">
              <div className="flex items-center justify-between gap-2 mb-6">
                <h2 className="text-lg font-bold text-foreground">
                  Horários de Funcionamento
                </h2>
                {isEditingSchedule ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSaveHours}
                    className="gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    Salvar
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSchedule(readHours());
                      setIsEditingSchedule(true);
                    }}
                    className="gap-1.5"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar
                  </Button>
                )}
              </div>

              {isEditingSchedule && (
                <p className="text-xs mb-3 text-muted-foreground">
                  O segundo período é opcional. Deixe os dois campos vazios para
                  atendimento contínuo.
                </p>
              )}
              {scheduleError && (
                <p role="alert" className="mb-3 text-sm text-destructive">
                  {scheduleError}
                </p>
              )}
              <div className="space-y-3">
                {schedule.map((item, index) => (
                  <div
                    key={item.day}
                    className="pb-3 border-b border-border last:border-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-foreground text-sm">
                        {item.day}
                      </p>
                      {isEditingSchedule && (
                        <input
                          type="checkbox"
                          aria-label={`Abrir loja no dia ${item.day}`}
                          checked={item.isOpen}
                          onChange={(e) =>
                            handleScheduleChange(
                              index,
                              "isOpen",
                              e.target.checked,
                            )
                          }
                          className="w-4 h-4 accent-primary cursor-pointer"
                        />
                      )}
                    </div>

                    {item.isOpen ? (
                      isEditingSchedule ? (
                        <div className="space-y-2">
                          {[
                            ["open", "close"],
                            ["breakEnd", "reopenClose"],
                          ].map(([start, end], period) => (
                            <div key={start} className="grid grid-cols-2 gap-2">
                              {[start, end].map((field, position) => (
                                <label
                                  key={field}
                                  className="text-xs text-muted-foreground"
                                >
                                  {position ? "Fechamento" : "Abertura"}{" "}
                                  {period + 1}
                                  <input
                                    type="time"
                                    aria-label={`${item.day} ${position ? "fechamento" : "abertura"} ${period + 1}`}
                                    value={item[field] ?? ""}
                                    onChange={(e) =>
                                      handleScheduleChange(
                                        index,
                                        field,
                                        e.target.value,
                                      )
                                    }
                                    className="block mt-1 w-full min-w-0 px-2 py-1 border border-border rounded bg-background text-foreground"
                                  />
                                </label>
                              ))}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground tabular-nums">
                          {formatHours(item)}
                        </p>
                      )
                    ) : (
                      <p className="text-xs text-red-600 dark:text-red-400">
                        Fechado
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
      <CancellationModal
        isOpen={isCancelModalOpen}
        onClose={() => {
          setIsCancelModalOpen(false);
          setSelectedReservation(null);
        }}
        reservation={selectedReservation}
        onConfirm={handleConfirmCancel}
      />
      <Footer />
    </div>
  );
}
