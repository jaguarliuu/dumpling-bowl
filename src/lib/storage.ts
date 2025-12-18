// Local storage helper for tracking unlocked dumplings
const STORAGE_KEY = 'my_unlocked_dumplings';

export const getUnlockedDumplings = (): string[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const saveUnlockedDumpling = (id: string) => {
  const current = getUnlockedDumplings();
  if (!current.includes(id)) {
    const updated = [id, ...current];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
};
