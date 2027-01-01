const KEY = "insper_store_hours_v1";
const days = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

function defaultHours() {
  return days.map((day, index) =>
    index === 0 || index === 6
      ? { day, isOpen: false, open: "", close: "" }
      : {
          day,
          isOpen: true,
          open: "09:00",
          close: "14:00",
          breakEnd: "15:00",
          reopenClose: "20:00",
        },
  );
}

function validPeriod(start, end) {
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  return time.test(start) && time.test(end) && start < end;
}

export function validDay(item) {
  if (!item || typeof item.isOpen !== "boolean") return false;
  if (!item.isOpen) return true;
  if (!validPeriod(item.open, item.close)) return false;
  if (!item.breakEnd && !item.reopenClose) return true;
  return (
    item.breakEnd >= item.close && validPeriod(item.breakEnd, item.reopenClose)
  );
}

export function readHours() {
  try {
    const hours = JSON.parse(localStorage.getItem(KEY));
    if (
      Array.isArray(hours) &&
      hours.length === days.length &&
      hours.every((item, i) => item?.day === days[i] && validDay(item))
    )
      return hours;
  } catch {
    // O navegador pode bloquear o armazenamento ou conter dados inválidos.
  }
  return defaultHours();
}

export function saveHours(hours) {
  localStorage.setItem(KEY, JSON.stringify(hours));
}

export function formatHours(item) {
  if (!item.isOpen) return "Fechado";
  const first = item.open + " – " + item.close;
  return item.breakEnd
    ? first + "  /  " + item.breakEnd + " – " + item.reopenClose
    : first;
}
