import { Exercise, MuscleGroup } from './types';

export const DEFAULT_EXERCISES: Exercise[] = [
  // Peito
  { id: 'p1', name: 'Supino Reto', muscleGroup: 'Peito', type: 'força' },
  { id: 'p2', name: 'Supino Inclinado', muscleGroup: 'Peito', type: 'força' },
  { id: 'p3', name: 'Crucifixo', muscleGroup: 'Peito', type: 'força' },
  { id: 'p4', name: 'Cross Over', muscleGroup: 'Peito', type: 'força' },
  { id: 'p5', name: 'Flexão de Braço', muscleGroup: 'Peito', type: 'força' },
  
  // Costas
  { id: 'c1', name: 'Puxada Frontal', muscleGroup: 'Costas', type: 'força' },
  { id: 'c2', name: 'Barra Fixa', muscleGroup: 'Costas', type: 'força' },
  { id: 'c3', name: 'Remada Curvada', muscleGroup: 'Costas', type: 'força' },
  { id: 'c4', name: 'Remada Baixa', muscleGroup: 'Costas', type: 'força' },
  { id: 'c5', name: 'Levantamento Terra', muscleGroup: 'Costas', type: 'força' },
  
  // Ombros
  { id: 'o1', name: 'Desenvolvimento Militar', muscleGroup: 'Ombros', type: 'força' },
  { id: 'o2', name: 'Elevação Lateral', muscleGroup: 'Ombros', type: 'força' },
  { id: 'o3', name: 'Elevação Frontal', muscleGroup: 'Ombros', type: 'força' },
  { id: 'o4', name: 'Crucifixo Invertido', muscleGroup: 'Ombros', type: 'força' },
  { id: 'o5', name: 'Encolhimento', muscleGroup: 'Ombros', type: 'força' },
  
  // Bíceps
  { id: 'b1', name: 'Rosca Direta', muscleGroup: 'Bíceps', type: 'força' },
  { id: 'b2', name: 'Rosca Alternada', muscleGroup: 'Bíceps', type: 'força' },
  { id: 'b3', name: 'Rosca Scott', muscleGroup: 'Bíceps', type: 'força' },
  { id: 'b4', name: 'Rosca Martelo', muscleGroup: 'Bíceps', type: 'força' },
  
  // Tríceps
  { id: 't1', name: 'Tríceps Pulley', muscleGroup: 'Tríceps', type: 'força' },
  { id: 't2', name: 'Tríceps Francês', muscleGroup: 'Tríceps', type: 'força' },
  { id: 't3', name: 'Mergulho', muscleGroup: 'Tríceps', type: 'força' },
  { id: 't4', name: 'Tríceps Testa', muscleGroup: 'Tríceps', type: 'força' },
  
  // Pernas
  { id: 'pe1', name: 'Agachamento Livre', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe2', name: 'Leg Press', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe3', name: 'Cadeira Extensora', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe4', name: 'Mesa Flexora', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe5', name: 'Afundo', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe6', name: 'Stiff', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe7', name: 'Panturrilha em Pé', muscleGroup: 'Pernas', type: 'força' },
  { id: 'pe8', name: 'Panturrilha Sentado', muscleGroup: 'Pernas', type: 'força' },
  
  // Abdômen
  { id: 'a1', name: 'Abdominal Supra', muscleGroup: 'Abdômen', type: 'força' },
  { id: 'a2', name: 'Abdominal Infra', muscleGroup: 'Abdômen', type: 'força' },
  { id: 'a3', name: 'Prancha', muscleGroup: 'Abdômen', type: 'força' },
  { id: 'a4', name: 'Elevação de Pernas', muscleGroup: 'Abdômen', type: 'força' },
];

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Pernas', 'Abdômen'
];
