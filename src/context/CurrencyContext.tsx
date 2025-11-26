import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { currencyService, ExchangeRates } from '../services/currencyService';

interface CurrencyContextType {
  selectedCurrency: string;
  exchangeRates: ExchangeRates | null;
  loading: boolean;
  error: string | null;
  setSelectedCurrency: (currency: string) => void;
  convert: (amount: number, fromCurrency: string, toCurrency?: string) => number;
  refreshRates: () => Promise<void>;
  lastUpdated: number | null;
}

const defaultContext: CurrencyContextType = {
  selectedCurrency: 'USD',
  exchangeRates: null,
  loading: false,
  error: null,
  setSelectedCurrency: () => {},
  convert: () => 0,
  refreshRates: async () => {},
  lastUpdated: null,
};

export const CurrencyContext = createContext<CurrencyContextType>(defaultContext);

export const CurrencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCurrency, setSelectedCurrencyState] = useState<string>('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  // Load selected currency from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('selected_currency');
    if (saved) {
      setSelectedCurrencyState(saved);
    }
  }, []);

  // Fetch exchange rates when component mounts or currency changes
  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    setLoading(true);
    setError(null);

    try {
      const rates = await currencyService.getExchangeRates('USD');
      setExchangeRates(rates);
      setLastUpdated(Date.now());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch exchange rates';
      setError(errorMessage);
      console.error('Currency fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const setSelectedCurrency = useCallback((currency: string) => {
    setSelectedCurrencyState(currency);
    localStorage.setItem('selected_currency', currency);
  }, []);

  const convert = useCallback(
    (amount: number, fromCurrency: string, toCurrency?: string): number => {
      if (!exchangeRates) return amount;

      const targetCurrency = toCurrency || selectedCurrency;
      return currencyService.convert(amount, fromCurrency, targetCurrency, exchangeRates);
    },
    [exchangeRates, selectedCurrency]
  );

  const refreshRates = useCallback(async () => {
    await fetchRates();
  }, []);

  return (
    <CurrencyContext.Provider
      value={{
        selectedCurrency,
        exchangeRates,
        loading,
        error,
        setSelectedCurrency,
        convert,
        refreshRates,
        lastUpdated,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};
