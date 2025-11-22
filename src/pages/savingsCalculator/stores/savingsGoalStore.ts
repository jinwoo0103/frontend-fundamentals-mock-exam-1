import { create } from 'zustand';

export interface SavingsGoal {
  targetAmount?: number;
  monthlyAmount?: number;
  term?: number;

  setTargetAmount: (targetAmount: number) => void;
  setMonthlyAmount: (monthlyAmount: number) => void;
  setTerm: (term: number) => void;
}

export const useSavingsGoalStore = create<SavingsGoal>()(set => ({
  targetAmount: undefined,
  monthlyAmount: undefined,
  term: undefined,

  setTargetAmount: (targetAmount: number) => set({ targetAmount }),
  setMonthlyAmount: (monthlyAmount: number) => set({ monthlyAmount }),
  setTerm: (term: number) => set({ term }),
}));
