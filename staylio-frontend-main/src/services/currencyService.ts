import { api } from './api';

export interface ExchangeRate {
  from: string;
  to: string;
  rate: number;
  timestamp: Date;
}

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  locale: string;
}

// Currency configurations
export const CURRENCIES: Record<string, CurrencyInfo> = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    locale: 'en-US'
  },
  PHP: {
    code: 'PHP',
    symbol: '₱',
    name: 'Philippine Peso',
    locale: 'en-PH'
  }
};

// Default base currency (what prices are stored in)
export const BASE_CURRENCY = 'USD';
export const DEFAULT_DISPLAY_CURRENCY = 'PHP';

class CurrencyService {
  private cache: Map<string, { rate: number; timestamp: number }> = new Map();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes

  // Get exchange rate from cache or API
  async getExchangeRate(from: string, to: string): Promise<number> {
    if (from === to) return 1;

    const cacheKey = `${from}_${to}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.rate;
    }

    try {
      // Note: In production, this would call your backend which would securely call the forex API
      // For now, we'll use a mock rate or call through your backend
      const response = await api.get(`/currency/rate?from=${from}&to=${to}`);
      const rate = response.data.rate;
      
      this.cache.set(cacheKey, { rate, timestamp: Date.now() });
      return rate;
    } catch (error) {
      console.error('Failed to fetch exchange rate:', error);
      // Fallback rates
      if (from === 'USD' && to === 'PHP') return 56.50; // Approximate USD to PHP
      if (from === 'PHP' && to === 'USD') return 0.0177; // Approximate PHP to USD
      return 1;
    }
  }

  // Convert amount between currencies
  async convert(amount: number, from: string, to: string): Promise<number> {
    const rate = await this.getExchangeRate(from, to);
    return amount * rate;
  }

  // Format currency with proper symbol and locale
  formatCurrency(amount: number, currencyCode: string = DEFAULT_DISPLAY_CURRENCY): string {
    const currency = CURRENCIES[currencyCode] || CURRENCIES[DEFAULT_DISPLAY_CURRENCY];
    
    try {
      return new Intl.NumberFormat(currency.locale, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(amount);
    } catch (error) {
      // Fallback formatting
      return `${currency.symbol}${amount.toFixed(2)}`;
    }
  }

  // Format with conversion from base currency
  async formatConverted(
    amount: number, 
    toCurrency: string = DEFAULT_DISPLAY_CURRENCY,
    fromCurrency: string = BASE_CURRENCY
  ): Promise<string> {
    const convertedAmount = await this.convert(amount, fromCurrency, toCurrency);
    return this.formatCurrency(convertedAmount, toCurrency);
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
  }
}

export const currencyService = new CurrencyService();