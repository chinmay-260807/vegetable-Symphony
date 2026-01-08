
export type InstrumentType = 'Violin' | 'Tuba' | 'Flute' | 'Percussion' | 'Piano';

export interface Vegetable {
  id: string;
  name: string;
  type: InstrumentType;
  color: string;
  emoji: string;
  description: string;
}

export interface PerformanceStats {
  title: string;
  conductorReview: string;
  duration: number;
  veggiesUsed: string[];
}
