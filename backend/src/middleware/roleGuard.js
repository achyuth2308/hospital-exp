const { ApiError } = require('../utils/ApiError');

/**
 * Role-based authorization middleware
 * @param {...string} allowedRoles - Roles that can access the route
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new ApiError(401, 'Authentication required'));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new ApiError(403, `Access denied. Required roles: ${allowedRoles.join(', ')}`)
            );
        }

        next();
    };
};

/**
 * Role constants for consistency
 */
const ROLES = {
    ADMIN: 'admin',
    DOCTOR: 'doctor',
    RECEPTIONIST: 'receptionist',
    LAB_TECHNICIAN: 'lab_technician',
    PATIENT: 'patient',
};

/**
 * Pre-defined role combinations for common use cases
 */
const ROLE_GROUPS = {
    STAFF: [ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST, ROLES.LAB_TECHNICIAN],
    CLINICAL: [ROLES.ADMIN, ROLES.DOCTOR],
    FRONT_DESK: [ROLES.ADMIN, ROLES.RECEPTIONIST],
    LAB: [ROLES.ADMIN, ROLES.LAB_TECHNICIAN],
    ALL: Object.values(ROLES),
};

module.exports = {
    authorize,
    ROLES,
    ROLE_GROUPS,
};
