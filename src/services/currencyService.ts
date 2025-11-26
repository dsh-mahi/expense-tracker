const API_KEY = '210cada17eab4dbe20fb41b7';
const API_BASE_URL = 'https://v6.exchangerate-api.com/v6';
const CACHE_KEY = 'exchange_rates_cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export interface ExchangeRates {
  base: string;
  rates: { [key: string]: number };
  timestamp: number;
}

interface CacheData {
  data: ExchangeRates;
  cachedAt: number;
}

export const currencyService = {
  /**
   * Fetch exchange rates from API or cache
   */
  async getExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRates> {
    try {
      // Check cache first
      const cached = this.getCachedRates(baseCurrency);
      if (cached) {
        return cached;
      }

      // Fetch from API
      const response = await fetch(`${API_BASE_URL}/${API_KEY}/latest/${baseCurrency}`);
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.result !== 'success') {
        throw new Error('API returned error');
      }

      const exchangeRates: ExchangeRates = {
        base: data.base_code,
        rates: data.conversion_rates,
        timestamp: data.time_last_update_unix * 1000,
      };

      // Cache the result
      this.cacheRates(baseCurrency, exchangeRates);

      return exchangeRates;
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      
      // Try to return stale cache if available
      const staleCache = this.getAnyCachedRates(baseCurrency);
      if (staleCache) {
        console.warn('Using stale cached rates due to API failure');
        return staleCache;
      }

      throw new Error('Unable to fetch exchange rates and no cached data available');
    }
  },

  /**
   * Get cached rates if valid
   */
  getCachedRates(baseCurrency: string): ExchangeRates | null {
    try {
      const cacheKey = `${CACHE_KEY}_${baseCurrency}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (!cached) return null;

      const cacheData: CacheData = JSON.parse(cached);
      const now = Date.now();

      // Check if cache is still valid
      if (now - cacheData.cachedAt < CACHE_DURATION) {
        return cacheData.data;
      }

      return null;
    } catch (error) {
      console.error('Error reading cache:', error);
      return null;
    }
  },

  /**
   * Get any cached rates (even if expired) - used as fallback
   */
  getAnyCachedRates(baseCurrency: string): ExchangeRates | null {
    try {
      const cacheKey = `${CACHE_KEY}_${baseCurrency}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (!cached) return null;

      const cacheData: CacheData = JSON.parse(cached);
      return cacheData.data;
    } catch (error) {
      console.error('Error reading cache:', error);
      return null;
    }
  },

  /**
   * Cache exchange rates
   */
  cacheRates(baseCurrency: string, rates: ExchangeRates): void {
    try {
      const cacheKey = `${CACHE_KEY}_${baseCurrency}`;
      const cacheData: CacheData = {
        data: rates,
        cachedAt: Date.now(),
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error caching rates:', error);
    }
  },

  /**
   * Convert amount from one currency to another
   */
  convert(amount: number, fromCurrency: string, toCurrency: string, rates: ExchangeRates): number {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    // If converting from base currency
    if (fromCurrency === rates.base) {
      return amount * (rates.rates[toCurrency] || 1);
    }

    // If converting to base currency
    if (toCurrency === rates.base) {
      return amount / (rates.rates[fromCurrency] || 1);
    }

    // Converting between two non-base currencies
    // First convert to base, then to target
    const amountInBase = amount / (rates.rates[fromCurrency] || 1);
    return amountInBase * (rates.rates[toCurrency] || 1);
  },

  /**
   * Get cache timestamp for display
   */
  getCacheTimestamp(baseCurrency: string): number | null {
    try {
      const cacheKey = `${CACHE_KEY}_${baseCurrency}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (!cached) return null;

      const cacheData: CacheData = JSON.parse(cached);
      return cacheData.cachedAt;
    } catch (error) {
      return null;
    }
  },
};
