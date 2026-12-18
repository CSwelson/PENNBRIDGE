import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(url, key);

let passwordRecovery = false;
const recoveryListeners = new Set<() => void>();

supabase.auth.onAuthStateChange((event) => {
  if (event !== "PASSWORD_RECOVERY") return;
  passwordRecovery = true;
  recoveryListeners.forEach((listener) => listener());
});

export function onPasswordRecovery(listener: () => void) {
  recoveryListeners.add(listener);
  if (passwordRecovery) listener();
  return () => {
    recoveryListeners.delete(listener);
  };
}

export function clearPasswordRecovery() {
  passwordRecovery = false;
}
