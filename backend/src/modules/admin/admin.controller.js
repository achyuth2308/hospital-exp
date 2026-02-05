const adminService = require('./admin.service');
const { ApiResponse, asyncHandler } = require('../../utils');

// User management
const listUsers = asyncHandler(async (req, res) => {
    const { page, limit, role, isActive, search } = req.query;
    const result = await adminService.listUsers({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        role,
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
        search,
    });
    ApiResponse.paginated(res, result.users, {
        page: result.page,
        limit: result.limit,
        total: result.total,
    });
});

const createUser = asyncHandler(async (req, res) => {
    const result = await adminService.createUser(req.body, req.user.id);
    ApiResponse.created(res, result, 'User created successfully');
});

const updateUser = asyncHandler(async (req, res) => {
    const result = await adminService.updateUser(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, result, 'User updated successfully');
});

const deactivateUser = asyncHandler(async (req, res) => {
    const result = await adminService.deactivateUser(req.params.id, req.user.id);
    ApiResponse.success(res, result, 'User deactivated');
});

const activateUser = asyncHandler(async (req, res) => {
    const result = await adminService.activateUser(req.params.id, req.user.id);
    ApiResponse.success(res, result, 'User activated');
});

// Department management
const listDepartments = asyncHandler(async (req, res) => {
    const departments = await adminService.listDepartments();
    ApiResponse.success(res, departments);
});

const createDepartment = asyncHandler(async (req, res) => {
    const result = await adminService.createDepartment(req.body, req.user.id);
    ApiResponse.created(res, result, 'Department created');
});

const updateDepartment = asyncHandler(async (req, res) => {
    const result = await adminService.updateDepartment(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, result, 'Department updated');
});

// Configuration
const getConfig = asyncHandler(async (req, res) => {
    const config = await adminService.getConfig();
    ApiResponse.success(res, config);
});

const updateConfig = asyncHandler(async (req, res) => {
    const result = await adminService.updateConfig(req.body, req.user.id);
    ApiResponse.success(res, result, 'Configuration updated');
});

// Reports
const getDailyReport = asyncHandler(async (req, res) => {
    const { date } = req.query;
    const report = await adminService.getDailyReport(date ? new Date(date) : new Date());
    ApiResponse.success(res, report);
});

const getRevenueReport = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const report = await adminService.getRevenueReport(startDate, endDate);
    ApiResponse.success(res, report);
});

// Audit logs
const getAuditLogs = asyncHandler(async (req, res) => {
    const { page, limit, userId, action, entityType } = req.query;
    const logs = await adminService.getAuditLogs({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 50,
        userId,
        action,
        entityType,
    });
    ApiResponse.success(res, logs);
});

module.exports = {
    listUsers,
    createUser,
    updateUser,
    deactivateUser,
    activateUser,
    listDepartments,
    createDepartment,
    updateDepartment,
    getConfig,
    updateConfig,
    getDailyReport,
    getRevenueReport,
    getAuditLogs,
};
