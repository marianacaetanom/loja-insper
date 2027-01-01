import { useRef, useState } from "react";
import { Clock, X } from "lucide-react";
import { readHours, formatHours } from "../../../data/storeHours";
import { Button } from "../ui/Button";

export function StoreHours() {
  const dialog = useRef(null);
  const [hours, setHours] = useState([]);
  const today = new Date().getDay();

  function openHours() {
    setHours(readHours());
    dialog.current.showModal();
  }

  return (
    <>
      <Button
        onClick={openHours}
        className="hours-button"
        aria-label="Horários de funcionamento"
        aria-haspopup="dialog"
        title="Horários de funcionamento"
      >
        <Clock size={16} />
        <span>Horários</span>
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="hours-title"
        className="feedback m-auto rounded-3xl bg-card text-foreground p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="hours-title" className="text-lg font-bold">
            Horários de funcionamento
          </h2>
          <button
            aria-label="Fechar horários"
            className="rounded-full p-2 hover:bg-muted"
            onClick={() => dialog.current.close()}
          >
            <X size={19} />
          </button>
        </div>
        <dl className="divide-y divide-border text-sm">
          {hours.map((item, index) => (
            <div
              key={item.day}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <dt className="font-semibold">
                {item.day}
                {index === today && (
                  <small className="ml-2 text-primary">Hoje</small>
                )}
              </dt>
              <dd className="tabular-nums text-muted-foreground">
                {formatHours(item)}
              </dd>
            </div>
          ))}
        </dl>
      </dialog>
    </>
  );
}
