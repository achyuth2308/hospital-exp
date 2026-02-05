const express = require('express');
const router = express.Router();

const publicController = require('./public.controller');

// All public routes - No authentication required

// Departments
router.get('/departments', publicController.getDepartments);

// Doctors
router.get('/doctors', publicController.getDoctors);
router.get('/doctors/:id', publicController.getDoctorProfile);
router.get('/doctors/:id/slots', publicController.getDoctorSlots);

// Hospital info (for contact page)
router.get('/hospital-info', publicController.getHospitalInfo);

module.exports = router;
