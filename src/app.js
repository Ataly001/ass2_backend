const express = require("express");
const { requestId } = require("./middleware/requestId");
const { logger } = require("./middleware/logger");
const { notFound } = require("./middleware/notFound");
const { errorHandler } = require("./middleware/errorHandler");
const expensesRouter = require("./routes/expenses.routes");

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    name: "Ataly Zhailybaev",
    group: "SE-2530",
    variant: 9,
    resource: "expenses",
    endpoints: [
      "GET /",
      "GET /api/expenses",
      "GET /api/expenses/:id",
      "POST /api/expenses",
      "PUT /api/expenses/:id",
      "PATCH /api/expenses/:id",
      "DELETE /api/expenses/:id",
    ],
  });
});

app.use("/api/expenses", expensesRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
