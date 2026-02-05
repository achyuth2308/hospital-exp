const { authenticate, optionalAuth } = require('./auth');
const { authorize, ROLES, ROLE_GROUPS } = require('./roleGuard');
const { validate } = require('./validate');
const { errorHandler, notFoundHandler } = require('./errorHandler');

module.exports = {
    authenticate,
    optionalAuth,
    authorize,
    ROLES,
    ROLE_GROUPS,
    validate,
    errorHandler,
    notFoundHandler,
};
