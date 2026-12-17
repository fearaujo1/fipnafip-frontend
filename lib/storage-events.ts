// Avisa a interface quando os dados salvos no navegador mudam, para que
// partes sempre visíveis (como o sino de notificações) se atualizem.

export const STORAGE_EVENT = "fipnafip:dados";

export function notifyStorageChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(STORAGE_EVENT));
}

/** Também ouve mudanças feitas em outras abas. */
export function subscribeToStorage(callback: () => void) {
  window.addEventListener(STORAGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(STORAGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
