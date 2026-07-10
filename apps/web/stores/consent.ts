import { create } from 'zustand';

interface ConsentState {
  isConsentRequired: boolean;
  setConsentRequired: (value: boolean) => void;
}

export const useConsentStore = create<ConsentState>((set) => ({
  isConsentRequired: false,
  setConsentRequired: (value) => set({ isConsentRequired: value }),
}));
