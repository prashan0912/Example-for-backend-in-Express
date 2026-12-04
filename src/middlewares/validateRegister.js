const { validateRegisterInput } = require("../validators/registerValidator");

/**
 * Express middleware that validates and sanitizes registration request bodies.
 */
function validateRegister(req, res, next) {
  const result = validateRegisterInput(req.body);

  if (!result.isValid) {
    const responseBody = {
      success: false,
      message: result.message,
    };

    if (result.errors) {
      responseBody.errors = result.errors;
    }

    return res.status(400).json(responseBody);
  }

  req.body = result.data;
  return next();
}

module.exports = validateRegister;
