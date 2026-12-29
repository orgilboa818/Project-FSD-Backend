/**
 * Fixed muscle-to-body-region taxonomy for deterministic RAG indexing.
 * Covers both granular muscle names and normalized Exercise.muscleGroup values.
 */
export const MUSCLE_TO_BODY_REGION: Record<string, readonly string[]> = {
  quadriceps: ['legs', 'lower body'],
  hamstrings: ['legs', 'lower body'],
  glutes: ['legs', 'lower body'],
  calves: ['legs', 'lower body'],
  adductors: ['legs', 'lower body'],
  abductors: ['legs', 'lower body'],
  legs: ['legs', 'lower body'],

  chest: ['chest', 'upper body', 'push'],

  lats: ['back', 'upper body', 'pull'],
  'middle back': ['back', 'upper body', 'pull'],
  'lower back': ['back', 'upper body', 'pull'],
  traps: ['back', 'upper body', 'pull'],
  back: ['back', 'upper body', 'pull'],

  shoulders: ['shoulders', 'upper body', 'push'],
  neck: ['shoulders', 'upper body'],

  biceps: ['arms', 'upper body', 'pull'],
  triceps: ['arms', 'upper body', 'push'],
  forearms: ['arms', 'upper body'],
  arms: ['arms', 'upper body'],

  abdominals: ['core', 'midsection'],
  core: ['core', 'midsection'],

  full_body: ['full body', 'upper body', 'lower body'],
};

/**
 * Maps a list of muscle groups to a deduplicated, sorted list of body regions.
 */
export function getBodyRegionsForMuscles(muscles: string[]): string[] {
  const regions = new Set<string>();
  for (const raw of muscles) {
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    const mapped = MUSCLE_TO_BODY_REGION[key];
    if (mapped) {
      mapped.forEach((r) => regions.add(r));
    } else {
      regions.add(key);
    }
  }
  return Array.from(regions).sort();
}
