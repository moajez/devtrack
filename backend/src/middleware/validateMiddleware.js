const { validationResult } = require('express-validator');

/**
 * Run express-validator checks and return structured 400 errors on failure.
 */
const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    message: result.array()[0].msg,
    errors: result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    })),
  });
};

module.exports = { handleValidation };
