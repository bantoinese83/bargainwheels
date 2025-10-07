'use client';

import { createContext, useState, useContext, ReactNode, useMemo } from 'react';
import type { CarWithId } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface CompareContextType {
  compareList: CarWithId[];
  addToCompare: (car: CarWithId) => void;
  removeFromCompare: (carId: string) => void;
  clearCompareList: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<CarWithId[]>([]);
  const { toast } = useToast();

  const addToCompare = (car: CarWithId) => {
    if (compareList.length >= 3) {
      toast({
        title: 'Comparison Limit Reached',
        description: 'You can only compare up to 3 cars at a time.',
        variant: 'destructive',
      });
      return;
    }
    if (!compareList.find((c) => c.id === car.id)) {
      setCompareList((prev) => [...prev, car]);
    }
  };

  const removeFromCompare = (carId: string) => {
    setCompareList((prev) => prev.filter((c) => c.id !== carId));
  };

  const clearCompareList = () => {
    setCompareList([]);
  };
  
  const value = useMemo(() => ({
    compareList,
    addToCompare,
    removeFromCompare,
    clearCompareList,
  }), [compareList]);

  return (
    <CompareContext.Provider value={value}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}
