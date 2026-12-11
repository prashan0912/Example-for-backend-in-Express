const validateBody = require("./validateBody");
const { validateLoginInput } = require("../validators/loginValidator");

/**
 * Express middleware that validates and normalizes login request bodies.
 */
const validateLogin = validateBody(validateLoginInput);

module.exports = validateLogin;
