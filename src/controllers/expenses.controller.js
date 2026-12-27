const ExpenseModel = require("../models/expenses.model");

async function listExpenses(req, res, next) {
  try {
    const data = await ExpenseModel.findAll(req.query.category);
    res.status(200).json({ count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getExpenseById(req, res, next) {
  try {
    const item = await ExpenseModel.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: { status: 404, message: "Expense not found" } });
    }
    return res.status(200).json({ data: item });
  } catch (err) {
    next(err);
  }
}

async function createExpense(req, res, next) {
  try {
    const created = await ExpenseModel.create(req.body);
    res
      .status(201)
      .set("Location", `/api/expenses/${created.id}`)
      .json({ data: created });
  } catch (err) {
    next(err);
  }
}

async function replaceExpense(req, res, next) {
  try {
    const updated = await ExpenseModel.saveUpdate(req.params.id, req.body, { partial: false });
    if (!updated) {
      return res.status(404).json({ error: { status: 404, message: "Expense not found" } });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

async function updateExpense(req, res, next) {
  try {
    const updated = await ExpenseModel.saveUpdate(req.params.id, req.body, { partial: true });
    if (!updated) {
      return res.status(404).json({ error: { status: 404, message: "Expense not found" } });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const deleted = await ExpenseModel.removeById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: { status: 404, message: "Expense not found" } });
    }
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listExpenses,
  getExpenseById,
  createExpense,
  replaceExpense,
  updateExpense,
  deleteExpense,
};
