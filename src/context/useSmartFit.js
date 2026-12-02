import { createContext, useContext } from 'react';

export const SmartFitContext = createContext(null);
const BOT_TOKEN = "9014678007:AAEMUpycwzXdOBoK4rDhRwZAD9M07ps55U4";git

export function useSmartFit() {
  const ctx = useContext(SmartFitContext);
  if (!ctx) {
    throw new Error('useSmartFit must be used within SmartFitProvider');
  }
  return ctx;
}
