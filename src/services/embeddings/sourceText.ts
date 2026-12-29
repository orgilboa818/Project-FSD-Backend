import { getBodyRegionsForMuscles } from './taxonomy';

export interface WorkoutExerciseSummary {
  name: string;
  muscleGroup: string;
}

export interface WorkoutSourceTextInput {
  title: string;
  description?: string;
  difficulty?: string;
  goal?: string;
  equipment?: string[];
  exercises: WorkoutExerciseSummary[];
}

export const SEARCH_DOCUMENT_PREFIX = 'search_document: ';
export const SEARCH_QUERY_PREFIX = 'search_query: ';

function uniqueSorted(values: string[]): string[] {
  return Array.from(
    new Set(values.map((v) => v.trim().toLowerCase()).filter(Boolean))
  ).sort();
}

/**
 * Deterministically composes `sourceText` for document-level workout indexing.
 * Uses the `search_document:` prefix required by nomic-embed-text and makes NO LLM calls.
 */
export function buildWorkoutSourceText(input: WorkoutSourceTextInput): string {
  const parts: string[] = [`Title: ${input.title.trim()}`];

  const desc = input.description?.trim();
  if (desc) {
    parts.push(`Description: ${desc}`);
  }

  if (input.difficulty) {
    parts.push(`Difficulty: ${input.difficulty.trim().toLowerCase()}`);
  }

  if (input.goal) {
    parts.push(`Goal: ${input.goal.trim().toLowerCase()}`);
  }

  const equipment = uniqueSorted(input.equipment ?? []);
  if (equipment.length > 0) {
    parts.push(`Equipment: ${equipment.join(', ')}`);
  }

  const exerciseNames = input.exercises
    .map((e) => e.name.trim())
    .filter(Boolean);
  if (exerciseNames.length > 0) {
    parts.push(`Exercises: ${exerciseNames.join(', ')}`);
  }

  const muscleGroups = uniqueSorted(input.exercises.map((e) => e.muscleGroup));
  if (muscleGroups.length > 0) {
    parts.push(`Muscle Groups: ${muscleGroups.join(', ')}`);
    const bodyRegions = getBodyRegionsForMuscles(muscleGroups);
    if (bodyRegions.length > 0) {
      parts.push(`Body Regions: ${bodyRegions.join(', ')}`);
    }
  }

  return `${SEARCH_DOCUMENT_PREFIX}${parts.join(' | ')}`;
}
