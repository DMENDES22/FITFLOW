export type MuscleGroup = 'Peito' | 'Costas' | 'Ombros' | 'Bíceps' | 'Tríceps' | 'Pernas' | 'Abdômen';
export type ExerciseType = 'força' | 'cardio';
export type SetType = 'A' | 'P' | 'V'; // Normal, Aquecimento (A), Progressão (P), Vigor (V) - adjust based on common app patterns if needed

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  type: ExerciseType;
  isFavorite?: boolean;
  isCustom?: boolean;
  lastUsed?: number; // timestamp
}

export interface ExerciseSet {
  id: string;
  reps: number;
  weight: number;
  rest: number; // in seconds
  type: SetType;
  completed: boolean;
}

export interface ConfiguredExercise extends Exercise {
  sets: ExerciseSet[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  name: string;
  date: number;
  exercises: ConfiguredExercise[];
  completed: boolean;
}

export interface UserHistory {
  workouts: WorkoutSession[];
  exerciseBestWeights: Record<string, number>; // exerciseId -> max weight
}
