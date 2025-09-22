import axios from "axios";

// API Configuration
const API_CONFIG = {
  binance: {
    baseUrl: process.env.BINANCE_API_URL || "https://api.binance.com/api/v3",
    endpoints: {
      ticker24hr: "/ticker/24hr",
      klines: "/klines",
      ticker: "/ticker/price",
      bookTicker: "/ticker/bookTicker",
      exchangeInfo: "/exchangeInfo",
    },
    rateLimits: {
      weight: 1200, // requests per minute
      orders: 10, // orders per second
    },
  },
  coingecko: {
    baseUrl:
      process.env.COINGECKO_API_URL || "https://api.coingecko.com/api/v3",
    endpoints: {
      ping: "/ping",
      coins: "/coins",
      simple: "/simple",
      history: "/coins/{id}/history",
      market_chart: "/coins/{id}/market_chart",
    },
    rateLimits: {
      requests: 50, // requests per minute for free tier
    },
  },
};

// Symbol mapping between different exchanges
const SYMBOL_MAPPING = {
  binance: {
    BTC: "BTCUSDT",
    ETH: "ETHUSDT",
    BNB: "BNBUSDT",
    ADA: "ADAUSDT",
    SOL: "SOLUSDT",
    DOT: "DOTUSDT",
    AVAX: "AVAXUSDT",
    MATIC: "MATICUSDT",
  },
  coingecko: {
    BTC: "bitcoin",
    ETH: "ethereum",
    BNB: "binancecoin",
    ADA: "cardano",
    SOL: "solana",
    DOT: "polkadot",
    AVAX: "avalanche-2",
    MATIC: "polygon",
  },
};

// Rate limiting manager
class RateLimitManager {
  constructor() {
    this.limits = new Map();
  }

  async checkLimit(api, endpoint) {
    const key = `${api}-${endpoint}`;
    const now = Date.now();
    const limit = this.limits.get(key);

    if (!limit) {
      this.limits.set(key, { count: 1, resetTime: now + 60000 });
      return true;
    }

    if (now > limit.resetTime) {
      this.limits.set(key, { count: 1, resetTime: now + 60000 });
      return true;
    }

    const maxRequests = api === "binance" ? 100 : 50; // Per minute
    if (limit.count >= maxRequests) {
      return false;
    }

    limit.count++;
    return true;
  }
}

const rateLimitManager = new RateLimitManager();

// Generic API Client
class APIClient {
  constructor(config) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "CryptoMarket/1.0.0",
      },
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error(`${config.name} API Error:`, error.message);
        throw error;
      }
    );
  }

  async makeRequest(endpoint, params = {}) {
    try {
      // Check rate limit
      const canMakeRequest = await rateLimitManager.checkLimit(
        this.config.name,
        endpoint
      );
      if (!canMakeRequest) {
        throw new Error(
          `Rate limit exceeded for ${this.config.name} ${endpoint}`
        );
      }

      const response = await this.client.get(endpoint, { params });
      return response.data;
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        throw new Error(
          `${this.config.name} API Error (${status}): ${
            data.msg || data.message || "Unknown error"
          }`
        );
      }
      throw error;
    }
  }
}

// Binance API Client
class BinanceClient extends APIClient {
  constructor() {
    super({ ...API_CONFIG.binance, name: "binance" });
  }

  async getTicker24hr(symbol = null) {
    const endpoint = this.config.endpoints.ticker24hr;
    const params = symbol
      ? { symbol: SYMBOL_MAPPING.binance[symbol] || symbol }
      : {};
    return this.makeRequest(endpoint, params);
  }

  async getKlines(
    symbol,
    interval = "1d",
    limit = 100,
    startTime = null,
    endTime = null
  ) {
    const endpoint = this.config.endpoints.klines;
    const params = {
      symbol: SYMBOL_MAPPING.binance[symbol] || symbol,
      interval,
      limit,
    };

    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;

    const data = await this.makeRequest(endpoint, params);

    // Transform Binance kline data to standard format
    return data.map((kline) => ({
      timestamp: kline[0],
      date: new Date(kline[0]).toISOString().split("T")[0],
      open: parseFloat(kline[1]),
      high: parseFloat(kline[2]),
      low: parseFloat(kline[3]),
      close: parseFloat(kline[4]),
      volume: parseFloat(kline[5]),
      price: parseFloat(kline[4]), // Use close as price
      priceChange: 0, // Will be calculated separately
      priceChangePercent: 0, // Will be calculated separately
      volatility:
        (Math.abs(parseFloat(kline[2]) - parseFloat(kline[3])) /
          parseFloat(kline[4])) *
        100,
    }));
  }

  async getCurrentPrice(symbol) {
    const endpoint = this.config.endpoints.ticker;
    const params = { symbol: SYMBOL_MAPPING.binance[symbol] || symbol };
    return this.makeRequest(endpoint, params);
  }

  async getExchangeInfo() {
    const endpoint = this.config.endpoints.exchangeInfo;
    return this.makeRequest(endpoint);
  }
}

// CoinGecko API Client
class CoinGeckoClient extends APIClient {
  constructor() {
    super({ ...API_CONFIG.coingecko, name: "coingecko" });
  }

  async getSimplePrice(ids, vs_currencies = "usd") {
    const endpoint = "/simple/price";
    const params = {
      ids: Array.isArray(ids) ? ids.join(",") : ids,
      vs_currencies,
      include_24hr_change: true,
      include_24hr_vol: true,
      include_last_updated_at: true,
    };
    return this.makeRequest(endpoint, params);
  }

  async getMarketChart(id, vs_currency = "usd", days = 30) {
    const endpoint = `/coins/${id}/market_chart`;
    const params = { vs_currency, days };
    return this.makeRequest(endpoint, params);
  }
}

// Service class that combines all API clients
class CryptoDataService {
  constructor() {
    this.binance = new BinanceClient();
    this.coingecko = new CoinGeckoClient();
  }

  async getMarketData(
    symbol,
    interval = "1d",
    limit = 100,
    startTime = null,
    endTime = null
  ) {
    try {
      // Get data from Binance
      const klineData = await this.binance.getKlines(
        symbol,
        interval,
        limit,
        startTime,
        endTime
      );

      // Calculate price changes
      const processedData = klineData.map((item, index) => {
        if (index > 0) {
          const prevPrice = klineData[index - 1].close;
          const priceChange = item.close - prevPrice;
          const priceChangePercent = (priceChange / prevPrice) * 100;

          return {
            ...item,
            priceChange,
            priceChangePercent,
          };
        }
        return item;
      });

      return {
        success: true,
        data: processedData,
        source: "binance",
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to fetch market data: ${error.message}`);
    }
  }

  async getTicker24hr(symbol = null) {
    try {
      const data = await this.binance.getTicker24hr(symbol);
      return {
        success: true,
        data,
        source: "binance",
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to fetch ticker data: ${error.message}`);
    }
  }

  async getCurrentPrices(symbols) {
    try {
      const promises = symbols.map((symbol) =>
        this.binance.getCurrentPrice(symbol)
      );
      const results = await Promise.allSettled(promises);

      const data = results.map((result, index) => ({
        symbol: symbols[index],
        success: result.status === "fulfilled",
        data: result.status === "fulfilled" ? result.value : null,
        error: result.status === "rejected" ? result.reason.message : null,
      }));

      return {
        success: true,
        data,
        source: "binance",
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to fetch current prices: ${error.message}`);
    }
  }

  async getExchangeInfo() {
    try {
      const data = await this.binance.getExchangeInfo();
      return {
        success: true,
        data,
        source: "binance",
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to fetch exchange info: ${error.message}`);
    }
  }

  // Get available symbols
  getAvailableSymbols() {
    return {
      success: true,
      data: {
        binance: Object.keys(SYMBOL_MAPPING.binance),
        coingecko: Object.keys(SYMBOL_MAPPING.coingecko),
      },
    };
  }
}

export default new CryptoDataService();
