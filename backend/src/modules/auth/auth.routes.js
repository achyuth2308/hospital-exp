const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');
const {
    registerValidation,
    loginValidation,
    refreshTokenValidation,
    changePasswordValidation,
} = require('./auth.validators');
const { authenticate, validate } = require('../../middleware');

// Public routes
router.post('/register', registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);
router.post('/refresh', refreshTokenValidation, validate, authController.refreshToken);

// Protected routes
router.post('/logout', authenticate, authController.logout);
router.post('/change-password', authenticate, changePasswordValidation, validate, authController.changePassword);
router.get('/profile', authenticate, authController.getProfile);

module.exports = router;
