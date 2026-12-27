function logger(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const ms = Date.now() - start;
    const shortId = (req.id || "00000000").slice(0, 8);
    const time = new Date().toISOString();
    console.log(`[${time}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });

  next();
}

module.exports = { logger };
