const validateBody = require("./validateBody");
const { validateRegisterInput } = require("../validators/registerValidator");

/**
 * Express middleware that validates and sanitizes registration request bodies.
 */
const validateRegister = validateBody(validateRegisterInput);

module.exports = validateRegister;
