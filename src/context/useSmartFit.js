import { createContext, useContext } from 'react';

export const SmartFitContext = createContext(null);

export function useSmartFit() {
  const ctx = useContext(SmartFitContext);
  if (!ctx) {
    throw new Error('useSmartFit must be used within SmartFitProvider');
  }
  return ctx;
}
