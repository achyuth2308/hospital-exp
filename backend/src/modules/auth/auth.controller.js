const authService = require('./auth.service');
const { ApiResponse, asyncHandler } = require('../../utils');

/**
 * Register new patient (self-registration)
 */
const register = asyncHandler(async (req, res) => {
    const result = await authService.registerPatient(req.body);
    ApiResponse.created(res, result, 'Registration successful. Please login.');
});

/**
 * Login with email and password
 */
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    ApiResponse.success(res, result, 'Login successful');
});

/**
 * Refresh access token
 */
const refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);
    ApiResponse.success(res, result, 'Token refreshed');
});

/**
 * Logout - invalidate refresh token
 */
const logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    await authService.logout(req.user.id, refreshToken);
    ApiResponse.success(res, null, 'Logged out successfully');
});

/**
 * Change password
 */
const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, currentPassword, newPassword);
    ApiResponse.success(res, null, 'Password changed successfully');
});

/**
 * Get current user profile
 */
const getProfile = asyncHandler(async (req, res) => {
    const profile = await authService.getUserProfile(req.user.id, req.user.role);
    ApiResponse.success(res, {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
        profile,
    });
});

module.exports = {
    register,
    login,
    refreshToken,
    logout,
    changePassword,
    getProfile,
};
