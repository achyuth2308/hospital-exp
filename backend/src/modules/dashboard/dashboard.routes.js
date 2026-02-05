const express = require('express');
const router = express.Router();

const dashboardController = require('./dashboard.controller');
const { authenticate, authorize, ROLES } = require('../../middleware');

// Admin dashboard
router.get('/admin/stats', authenticate, authorize(ROLES.ADMIN), dashboardController.getAdminStats);

// Doctor dashboard
router.get('/doctor/stats', authenticate, authorize(ROLES.DOCTOR), dashboardController.getDoctorStats);

// Receptionist dashboard
router.get('/receptionist/stats', authenticate, authorize(ROLES.RECEPTIONIST), dashboardController.getReceptionistStats);

// Lab dashboard
router.get('/lab/stats', authenticate, authorize(ROLES.LAB_TECHNICIAN), dashboardController.getLabStats);

// Patient dashboard
router.get('/patient/stats', authenticate, authorize(ROLES.PATIENT), dashboardController.getPatientStats);

module.exports = router;
