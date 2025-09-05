import { useEffect, useState } from "react";

/** 
 * useDraft
 * - Initialise depuis localStorage si présent
 * - Auto-save à intervalle régulier
 */
export function useDraft<T>(key: string, initial: T, intervalMs: number = 5000) {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) as T : initial;
    } catch {
      return initial;
    }
  });

  // Auto-save périodique
  useEffect(() => {
    const id = setInterval(() => {
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {}
    }, intervalMs);
    return () => clearInterval(id);
  }, [key, state, intervalMs]);

  // Sauvegarde immédiate à chaque changement (anti-perte si on quitte vite)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);

  // Expose aussi une méthode pour effacer le brouillon
  const clear = () => localStorage.removeItem(key);

  return { state, setState, clear };
}
