import User from "../models/User.js";

/**
 * @desc    Get user profile
 * @route   GET /api/user/profile
 * @access  Private
 */
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        preferences: user.preferences,
        portfolio: user.portfolio,
        avatar: user.avatar,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
    });
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/user/profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, preferences } = req.body;
    const userId = req.user.id;

    // Check if email is being changed and already exists
    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email.toLowerCase();
    if (preferences)
      updateData.preferences = { ...req.user.preferences, ...preferences };

    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        preferences: user.preferences,
        portfolio: user.portfolio,
        avatar: user.avatar,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
    });
  }
};

/**
 * @desc    Add symbol to favorites
 * @route   POST /api/user/favorites/:symbol
 * @access  Private
 */
export const addFavorite = async (req, res) => {
  try {
    const { symbol } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user.preferences.favoriteSymbols.includes(symbol.toUpperCase())) {
      user.preferences.favoriteSymbols.push(symbol.toUpperCase());
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: "Symbol added to favorites",
      favorites: user.preferences.favoriteSymbols,
    });
  } catch (error) {
    console.error("Add favorite error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding favorite",
    });
  }
};

/**
 * @desc    Remove symbol from favorites
 * @route   DELETE /api/user/favorites/:symbol
 * @access  Private
 */
export const removeFavorite = async (req, res) => {
  try {
    const { symbol } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId);

    user.preferences.favoriteSymbols = user.preferences.favoriteSymbols.filter(
      (fav) => fav !== symbol.toUpperCase()
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Symbol removed from favorites",
      favorites: user.preferences.favoriteSymbols,
    });
  } catch (error) {
    console.error("Remove favorite error:", error);
    res.status(500).json({
      success: false,
      message: "Error removing favorite",
    });
  }
};

/**
 * @desc    Add portfolio entry
 * @route   POST /api/user/portfolio
 * @access  Private
 */
export const addPortfolioEntry = async (req, res) => {
  try {
    const { symbol, amount, purchasePrice, purchaseDate, notes } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);

    user.portfolio.push({
      symbol: symbol.toUpperCase(),
      amount,
      purchasePrice,
      purchaseDate: new Date(purchaseDate),
      notes,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "Portfolio entry added",
      portfolio: user.portfolio,
    });
  } catch (error) {
    console.error("Add portfolio entry error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding portfolio entry",
    });
  }
};

/**
 * @desc    Get user portfolio
 * @route   GET /api/user/portfolio
 * @access  Private
 */
export const getPortfolio = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      portfolio: user.portfolio,
    });
  } catch (error) {
    console.error("Get portfolio error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching portfolio",
    });
  }
};

/**
 * @desc    Delete portfolio entry
 * @route   DELETE /api/user/portfolio/:entryId
 * @access  Private
 */
export const deletePortfolioEntry = async (req, res) => {
  try {
    const { entryId } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId);

    user.portfolio = user.portfolio.filter(
      (entry) => entry._id.toString() !== entryId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: "Portfolio entry deleted",
      portfolio: user.portfolio,
    });
  } catch (error) {
    console.error("Delete portfolio entry error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting portfolio entry",
    });
  }
};
