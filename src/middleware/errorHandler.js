function errorHandler(err, req, res, next) {
  if (
    err &&
    (err.type === "entity.parse.failed" ||
      (err instanceof SyntaxError && err.status === 400))
  ) {
    return res.status(400).json({
      error: {
        status: 400,
        message: "Invalid JSON in request body",
      },
    });
  }

  const status = Number.isInteger(err && err.status) ? err.status : 500;
  if (status >= 500) {
    console.error(`[${req.id || "no-id"}]`, err);
    return res.status(500).json({
      error: {
        status: 500,
        message: "Internal server error",
        requestId: req.id,
      },
    });
  }

  return res.status(status).json({
    error: {
      status,
      message: (err && err.message) || "Request error",
    },
  });
}

module.exports = { errorHandler };
