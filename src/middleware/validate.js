const { validateExpense } = require("../models/expenses.model");

function validateBody(options = {}) {
  return (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        error: {
          status: 400,
          message: "Validation failed",
          details: ["Request body must be a JSON object"],
        },
      });
    }

    const errors = validateExpense(body, options);
    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          status: 400,
          message: "Validation failed",
          details: errors,
        },
      });
    }

    next();
  };
}

module.exports = { validateBody };
