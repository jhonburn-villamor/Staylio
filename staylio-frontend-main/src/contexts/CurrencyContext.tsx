import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { currencyService, CURRENCIES, DEFAULT_DISPLAY_CURRENCY, BASE_CURRENCY } from '@/services/currencyService';

interface CurrencyContextType {
  currentCurrency: string;
  baseCurrency: string;
  exchangeRate: number;
  isLoading: boolean;
  setCurrency: (currency: string) => void;
  formatPrice: (amount: number, includeConversion?: boolean) => string;
  convertPrice: (amount: number) => Promise<number>;
  formatPriceSync: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currentCurrency, setCurrentCurrency] = useState<string>(DEFAULT_DISPLAY_CURRENCY);
  const [exchangeRate, setExchangeRate] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Load saved currency preference
  useEffect(() => {
    const savedCurrency = localStorage.getItem('preferredCurrency');
    if (savedCurrency && CURRENCIES[savedCurrency]) {
      setCurrentCurrency(savedCurrency);
    }
  }, []);

  // Fetch exchange rate when currency changes
  useEffect(() => {
    const fetchRate = async () => {
      if (currentCurrency === BASE_CURRENCY) {
        setExchangeRate(1);
        return;
      }

      setIsLoading(true);
      try {
        const rate = await currencyService.getExchangeRate(BASE_CURRENCY, currentCurrency);
        setExchangeRate(rate);
      } catch (error) {
        console.error('Failed to fetch exchange rate:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRate();
  }, [currentCurrency]);

  const setCurrency = (currency: string) => {
    if (CURRENCIES[currency]) {
      setCurrentCurrency(currency);
      localStorage.setItem('preferredCurrency', currency);
    }
  };

  const convertPrice = async (amount: number): Promise<number> => {
    if (currentCurrency === BASE_CURRENCY) return amount;
    return currencyService.convert(amount, BASE_CURRENCY, currentCurrency);
  };

  const formatPrice = (amount: number, includeConversion: boolean = true): string => {
    if (includeConversion && currentCurrency !== BASE_CURRENCY) {
      const convertedAmount = amount * exchangeRate;
      return currencyService.formatCurrency(convertedAmount, currentCurrency);
    }
    return currencyService.formatCurrency(amount, currentCurrency);
  };

  const formatPriceSync = (amount: number): string => {
    // Use cached exchange rate for synchronous formatting
    const convertedAmount = currentCurrency === BASE_CURRENCY ? amount : amount * exchangeRate;
    return currencyService.formatCurrency(convertedAmount, currentCurrency);
  };

  const value: CurrencyContextType = {
    currentCurrency,
    baseCurrency: BASE_CURRENCY,
    exchangeRate,
    isLoading,
    setCurrency,
    formatPrice,
    convertPrice,
    formatPriceSync
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}