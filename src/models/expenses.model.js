const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const filePath = path.join(__dirname, "..", "..", "data", "expenses.json");
const FIELDS = ["description", "amount", "category", "date"];

function has(obj, key) {
  return Object.hasOwn(obj, key);
}

function isValidDate(str) {
  if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(`${str}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(str);
}

function pickExpenseFields(body) {
  const out = {};
  for (const key of FIELDS) {
    if (has(body, key)) out[key] = body[key];
  }
  return out;
}

function validateExpense(body, { partial = false } = {}) {
  const data = pickExpenseFields(body);
  const errors = [];

  if (partial && Object.keys(data).length === 0) {
    errors.push("At least one field is required");
  }

  if (!partial || has(data, "description")) {
    if (typeof data.description !== "string" || data.description.trim() === "") {
      errors.push("description must be a non-empty string");
    }
  }
  if (!partial || has(data, "amount")) {
    if (typeof data.amount !== "number" || Number.isNaN(data.amount) || data.amount <= 0) {
      errors.push("amount must be a number greater than 0");
    }
  }
  if (!partial || has(data, "category")) {
    if (typeof data.category !== "string" || data.category.trim() === "") {
      errors.push("category must be a non-empty string");
    }
  }
  if (!partial || has(data, "date")) {
    if (!isValidDate(data.date)) {
      errors.push("date must be a valid date in YYYY-MM-DD format");
    }
  }

  return errors;
}

async function readAll() {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, "[]\n", "utf8");
      return [];
    }
    throw err;
  }
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
}

async function findAll(category) {
  const list = await readAll();
  if (!category) return list;
  const target = String(category).toLowerCase();
  return list.filter((x) => typeof x.category === "string" && x.category.toLowerCase() === target);
}

async function findById(id) {
  const list = await readAll();
  return list.find((x) => x.id === id) || null;
}

async function create(body) {
  const input = pickExpenseFields(body);
  const now = new Date().toISOString();
  const item = {
    id: crypto.randomUUID(),
    description: input.description.trim(),
    amount: input.amount,
    category: input.category.trim(),
    date: input.date,
    createdAt: now,
    updatedAt: now,
  };
  const list = await readAll();
  list.push(item);
  await writeAll(list);
  return item;
}

async function saveUpdate(id, body, { partial }) {
  const list = await readAll();
  const idx = list.findIndex((x) => x.id === id);
  if (idx === -1) return null;

  const input = pickExpenseFields(body);
  const old = list[idx];
  const base = partial ? old : { id: old.id, createdAt: old.createdAt };

  const updated = {
    ...base,
    ...input,
    description: has(input, "description") ? input.description.trim() : base.description,
    category: has(input, "category") ? input.category.trim() : base.category,
    id: old.id,
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };

  list[idx] = updated;
  await writeAll(list);
  return updated;
}

async function removeById(id) {
  const list = await readAll();
  const idx = list.findIndex((x) => x.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  await writeAll(list);
  return true;
}

module.exports = {
  validateExpense,
  findAll,
  findById,
  create,
  saveUpdate,
  removeById,
};
