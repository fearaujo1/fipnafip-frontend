"use client";

import { useSyncExternalStore } from "react";

import { subscribeToStorage } from "@/lib/storage-events";

function readSnapshot() {
  // Texto de todas as chaves do app: muda sempre que algum dado muda.
  const values: string[] = [];
  for (let index = 0; index < window.localStorage.length; index++) {
    const key = window.localStorage.key(index);
    if (key?.startsWith("fipnafip:")) values.push(`${key}=${window.localStorage.getItem(key)}`);
  }
  return values.sort().join("\n");
}

/**
 * Versão atual dos dados salvos. É `null` no HTML estático (sem localStorage),
 * o que também serve para saber se já está no navegador.
 */
export function useStorageVersion() {
  return useSyncExternalStore(subscribeToStorage, readSnapshot, () => null);
}
