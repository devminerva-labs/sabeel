// Node ≥22 ships its own built-in `localStorage` (Web Storage API), which
// shadows jsdom's working implementation on `globalThis` and is a stub
// (throws/no-ops) unless `--localstorage-file` points at a real path. That
// breaks any test touching localStorage regardless of jsdom config. Replace
// it with a minimal in-memory Storage so tests are deterministic across
// Node/jsdom versions.
class MemoryStorage implements Storage {
  private store = new Map<string, string>()

  get length() {
    return this.store.size
  }

  clear(): void {
    this.store.clear()
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.store.delete(key)
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value))
  }
}

for (const key of ['localStorage', 'sessionStorage'] as const) {
  Object.defineProperty(globalThis, key, {
    value: new MemoryStorage(),
    configurable: true,
    writable: true,
  })
}
