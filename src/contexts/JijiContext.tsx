'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

interface JijiContextType {
  isJijiUnlocked: boolean;
  unlockJiji: () => void;
}

const JijiContext = createContext<JijiContextType | null>(null);

export function JijiProvider({ children }: { children: React.ReactNode }) {
  const [isJijiUnlocked, setIsJijiUnlocked] = useState(false);

  const unlockJiji = useCallback(() => {
    setIsJijiUnlocked(true);
  }, []);

  const value = React.useMemo(() => ({
    isJijiUnlocked,
    unlockJiji
  }), [isJijiUnlocked, unlockJiji]);

  return (
    <JijiContext.Provider value={value}>
      {children}
    </JijiContext.Provider>
  );
}

export function useJiji() {
  const ctx = useContext(JijiContext);
  if (!ctx) throw new Error('useJiji must be used within JijiProvider');
  return ctx;
}
