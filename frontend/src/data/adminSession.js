const endpoint = "/api/sugestoes/sessao";
const pendingKey = "insper_admin_logout_pending";
let inFlight;

export async function loginAdmin(email, password) {
  // Evita que uma saída anterior apague o cookie do novo login.
  if (inFlight) await inFlight;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (response.status === 401) return false;
  if (response.status !== 204)
    throw new Error("Sessão administrativa indisponível");
  localStorage.removeItem(pendingKey);
  return true;
}

export function retryAdminLogout() {
  if (inFlight) return inFlight;
  if (!localStorage.getItem(pendingKey)) return;

  inFlight = fetch(endpoint, {
    method: "DELETE",
    keepalive: true,
    signal: AbortSignal.timeout(3000),
  })
    .then((response) => {
      if (response.status === 204 || response.status === 401) {
        localStorage.removeItem(pendingKey);
        return true;
      }
      return false;
    })
    .catch(() => false)
    .finally(() => {
      inFlight = undefined;
    });
  return inFlight;
}

export function logoutAdmin() {
  localStorage.setItem(pendingKey, "1");
  return retryAdminLogout();
}
