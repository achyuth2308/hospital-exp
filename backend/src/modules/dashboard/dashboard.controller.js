const dashboardService = require('./dashboard.service');
const { ApiResponse, asyncHandler } = require('../../utils');

const getAdminStats = asyncHandler(async (req, res) => {
    const stats = await dashboardService.getAdminStats();
    ApiResponse.success(res, stats);
});

const getDoctorStats = asyncHandler(async (req, res) => {
    const stats = await dashboardService.getDoctorStats(req.user.id);
    ApiResponse.success(res, stats);
});

const getReceptionistStats = asyncHandler(async (req, res) => {
    const stats = await dashboardService.getReceptionistStats();
    ApiResponse.success(res, stats);
});

const getLabStats = asyncHandler(async (req, res) => {
    const stats = await dashboardService.getLabStats(req.user.id);
    ApiResponse.success(res, stats);
});

const getPatientStats = asyncHandler(async (req, res) => {
    const stats = await dashboardService.getPatientStats(req.user.id);
    ApiResponse.success(res, stats);
});

module.exports = {
    getAdminStats,
    getDoctorStats,
    getReceptionistStats,
    getLabStats,
    getPatientStats,
};
