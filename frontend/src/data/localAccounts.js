// Contas de demonstração neste navegador, independentes das sessões Flask.
const KEY = "insper_local_accounts_v1";

function readAccounts() {
  if (typeof window === "undefined") return [];
  const accounts = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
  if (!Array.isArray(accounts)) throw new Error("Cadastro local inválido");
  return accounts;
}

export function localUsers() {
  return readAccounts().map(({ profile }) => ({ ...profile, isAdmin: false }));
}

async function derivePassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: new Uint8Array(salt),
      iterations: 600000,
    },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits));
}

export async function saveAccount(email, password, promotions) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const digest = await derivePassword(password, salt);
  const accounts = readAccounts();
  if (accounts.some(({ profile }) => profile.email === email)) return false;
  const profile = {
    _id: crypto.randomUUID(),
    email,
    nome: email.split("@")[0],
    notificacoes_push: false,
    promocoes_email: promotions,
    isAdmin: false,
  };
  accounts.push({ profile, salt, digest });
  window.localStorage.setItem(KEY, JSON.stringify(accounts));
  return true;
}

export async function matchesPassword(id, password) {
  const account = readAccounts().find(({ profile }) => profile._id === id);
  if (!account) return false;
  const digest = await derivePassword(password, account.salt);
  return digest.every((value, index) => value === account.digest[index]);
}
