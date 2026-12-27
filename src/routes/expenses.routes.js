const express = require("express");
const { validateBody } = require("../middleware/validate");
const controller = require("../controllers/expenses.controller");

const router = express.Router();

function methodNotAllowed(allowedMethods) {
  return (req, res) => {
    res.set("Allow", allowedMethods.join(", "));
    res.status(405).json({
      error: {
        status: 405,
        message: "Method Not Allowed",
      },
    });
  };
}

router
  .route("/")
  .get(controller.listExpenses)
  .post(validateBody(), controller.createExpense)
  .all(methodNotAllowed(["GET", "POST"]));

router
  .route("/:id")
  .get(controller.getExpenseById)
  .put(validateBody(), controller.replaceExpense)
  .patch(validateBody({ partial: true }), controller.updateExpense)
  .delete(controller.deleteExpense)
  .all(methodNotAllowed(["GET", "PUT", "PATCH", "DELETE"]));

module.exports = router;
