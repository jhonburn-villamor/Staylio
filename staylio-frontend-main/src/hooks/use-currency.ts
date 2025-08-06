import { useCurrency } from '@/contexts/CurrencyContext';
import { useEffect, useState } from 'react';

export function useFormattedPrice(amount: number): string {
  const { formatPriceSync, exchangeRate, currentCurrency } = useCurrency();
  const [formattedPrice, setFormattedPrice] = useState<string>('');

  useEffect(() => {
    setFormattedPrice(formatPriceSync(amount));
  }, [amount, exchangeRate, currentCurrency, formatPriceSync]);

  // Return a loading state initially
  return formattedPrice || formatPriceSync(amount);
}

export function usePriceCalculation(basePrice: number, quantity: number = 1, nights: number = 1) {
  const { exchangeRate, currentCurrency, formatPriceSync } = useCurrency();
  
  const subtotal = basePrice * quantity * nights;
  const taxRate = 0.12; // 12% tax
  const taxes = subtotal * taxRate;
  const total = subtotal + taxes;

  return {
    basePrice: formatPriceSync(basePrice),
    subtotal: formatPriceSync(subtotal),
    taxes: formatPriceSync(taxes),
    total: formatPriceSync(total),
    rawValues: {
      basePrice: basePrice * exchangeRate,
      subtotal: subtotal * exchangeRate,
      taxes: taxes * exchangeRate,
      total: total * exchangeRate
    }
  };
}