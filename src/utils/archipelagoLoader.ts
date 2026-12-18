let cachedArchipelago: Promise<typeof import('../components/DuskArchipelago')> | null = null;

export function loadDuskArchipelago() {
  if (!cachedArchipelago) {
    cachedArchipelago = import('../components/DuskArchipelago');
  }
  return cachedArchipelago;
}
