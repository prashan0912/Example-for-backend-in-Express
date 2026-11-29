function validateRegister(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "Request body must be an object",
    });
  }

  const userName = typeof body.userName === "string" ? body.userName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;
  const errors = [];

  if (userName.length < 5 || userName.length > 20) {
    errors.push("userName must be between 5 and 20 characters");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    errors.push("Please provide a valid email address");
  }

  if (
    typeof password !== "string" ||
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password)
  ) {
    errors.push(
      "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character",
    );
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid registration data",
      errors,
    });
  }

  req.body = { userName, email, password };
  return next();
}

module.exports = validateRegister;
