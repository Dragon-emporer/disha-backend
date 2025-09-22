import cryptoService from '../services/cryptoService.js';

/**
 * @desc    Get market data for a specific symbol
 * @route   GET /api/crypto/market/:symbol
 * @access  Public
 */
export const getMarketData = async (req, res) => {
  try {
    const { symbol } = req.params;
    const { interval = '1d', limit = 100, startTime, endTime } = req.query;

    const result = await cryptoService.getMarketData(
      symbol.toUpperCase(),
      interval,
      parseInt(limit),
      startTime ? parseInt(startTime) : null,
      endTime ? parseInt(endTime) : null
    );

    res.status(200).json(result);
  } catch (error) {
    console.error('Get market data error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get 24hr ticker data
 * @route   GET /api/crypto/ticker
 * @access  Public
 */
export const getTicker24hr = async (req, res) => {
  try {
    const { symbol } = req.query;

    const result = await cryptoService.getTicker24hr(symbol ? symbol.toUpperCase() : null);

    res.status(200).json(result);
  } catch (error) {
    console.error('Get ticker error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get current prices for multiple symbols
 * @route   POST /api/crypto/prices
 * @access  Public
 */
export const getCurrentPrices = async (req, res) => {
  try {
    const { symbols } = req.body;

    if (!symbols || !Array.isArray(symbols)) {
      return res.status(400).json({
        success: false,
        message: 'Symbols array is required'
      });
    }

    const upperSymbols = symbols.map(s => s.toUpperCase());
    const result = await cryptoService.getCurrentPrices(upperSymbols);

    res.status(200).json(result);
  } catch (error) {
    console.error('Get current prices error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get exchange information
 * @route   GET /api/crypto/exchange-info
 * @access  Public
 */
export const getExchangeInfo = async (req, res) => {
  try {
    const result = await cryptoService.getExchangeInfo();
    res.status(200).json(result);
  } catch (error) {
    console.error('Get exchange info error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get available symbols
 * @route   GET /api/crypto/symbols
 * @access  Public
 */
export const getAvailableSymbols = async (req, res) => {
  try {
    const result = cryptoService.getAvailableSymbols();
    res.status(200).json(result);
  } catch (error) {
    console.error('Get symbols error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get user's favorite symbols with market data
 * @route   GET /api/crypto/favorites
 * @access  Private
 */
export const getFavorites = async (req, res) => {
  try {
    const user = req.user;
    const favoriteSymbols = user.preferences?.favoriteSymbols || [];

    if (favoriteSymbols.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No favorite symbols found'
      });
    }

    const result = await cryptoService.getCurrentPrices(favoriteSymbols);

    res.status(200).json({
      success: true,
      data: result.data,
      favorites: favoriteSymbols,
      timestamp: result.timestamp
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};