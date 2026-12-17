'use client';

import { useSyncExternalStore } from 'react';
import type { Confirmations, FieldKey, SpecValue } from '@/domain/spec';

// Prototype only: confirmations live in this browser. A real version needs a shared database with an audit log.
type Store = Record<string, Confirmations>;
const KEY = 'hm-order-desk:confirmations:v1';
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Store } = { raw: null, value: {} };

function read(): Store {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: raw ? (JSON.parse(raw) as Store) : {} };
    } catch {
      cache = { raw, value: {} };
    }
  }
  return cache.value;
}

function write(next: Store) {
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useConfirmations() {
  const store = useSyncExternalStore<Store | null>(subscribe, read, () => null);
  return {
    loaded: store !== null,
    forOrder: (ref: string): Confirmations => store?.[ref] ?? {},
    confirm: (ref: string, field: FieldKey, value: SpecValue) =>
      write({ ...read(), [ref]: { ...read()[ref], [field]: value } }),
    unconfirm: (ref: string, field: FieldKey) => {
      const current = { ...read()[ref] };
      delete current[field];
      write({ ...read(), [ref]: current });
    },
    reset: () => write({}),
  };
}
