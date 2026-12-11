"use strict";

const form = document.getElementById("expense-form");
const amountField = document.getElementById("expense-amount");
const currencyField = document.getElementById("expense-currency");
const categoryField = document.getElementById("expense-category");
const dateField = document.getElementById("expense-date");
const statusMessage = document.getElementById("form-status");
const reportMonth = document.getElementById("report-month");
const reportTotal = document.getElementById("report-total");
const reportError = document.getElementById("report-error");
const reportComparison = document.getElementById("report-comparison");
const reportPreviousMonth = document.getElementById("report-previous-month");
const reportPreviousTotal = document.getElementById("report-previous-total");
const reportDifference = document.getElementById("report-difference");
const categories = ["Еда", "Транспорт", "Дом", "Другое"];
const currencyLabels = new Map([["KZT", "₸"], ["USD", "USD"], ["EUR", "EUR"], ["RUB", "RUB"]]);
const expenseStorageKey = "rasxody.expenses.v1";
const numberFormat = new Intl.NumberFormat("ru-RU");
const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "long" });

function localMonth(date) {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

const today = new Date();
dateField.value = `${localMonth(today)}-${String(today.getDate()).padStart(2, "0")}`;

function amountError(value) {
  const trimmed = value.trim();
  if (!trimmed) return "Введите сумму.";
  // Пробелы допускаются только как разделители групп из трёх цифр.
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:[ \u00a0\u202f][0-9]{3})+)$/.test(trimmed)) {
    return "Введите целую сумму больше нуля, например 5 000.";
  }
  const amount = Number(trimmed.replace(/[ \u00a0\u202f]/g, ""));
  if (!Number.isSafeInteger(amount)) return "Сумма слишком большая. Введите меньшее число.";
  return amount > 0 ? "" : "Сумма должна быть больше нуля.";
}

function validDate(value) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

function readExpenses() {
  const saved = localStorage.getItem(expenseStorageKey);
  const expenses = saved === null ? [] : JSON.parse(saved);
  if (!Array.isArray(expenses) || !expenses.every((expense) =>
    expense && Number.isSafeInteger(expense.amount) && expense.amount > 0 &&
    typeof expense.category === "string" && expense.category.trim() &&
    typeof expense.date === "string" && validDate(expense.date) &&
    currencyLabels.has(expense.currency ?? "KZT")
  )) {
    throw new Error("Invalid saved expenses");
  }
  return expenses;
}

function formatAmount(amount, currency) {
  return `${numberFormat.format(amount)} ${currencyLabels.get(currency)}`;
}

function renderMonthlyReport(expenses) {
  const now = new Date();
  const previous = new Date(now);
  previous.setDate(1);
  previous.setMonth(previous.getMonth() - 1);
  reportMonth.textContent = `${monthFormat.format(now)} ${now.getFullYear()}`;
  reportError.hidden = expenses !== null;
  reportComparison.hidden = expenses === null;
  if (expenses === null) {
    reportTotal.textContent = "";
    return;
  }

  const currentTotals = new Map();
  const previousTotals = new Map();
  const totalsByMonth = new Map([
    [localMonth(now), currentTotals],
    [localMonth(previous), previousTotals],
  ]);
  for (const expense of expenses) {
    const totals = totalsByMonth.get(expense.date.slice(0, 7));
    if (!totals) continue;
    const currency = expense.currency ?? "KZT";
    totals.set(currency, (totals.get(currency) ?? 0n) + BigInt(expense.amount));
  }

  const currencies = [...currencyLabels.keys()].filter((currency) =>
    currentTotals.has(currency) || previousTotals.has(currency)
  );
  if (currencies.length === 0) currencies.push("KZT");

  const currentAmounts = [];
  const previousAmounts = [];
  const differences = [];
  for (const currency of currencies) {
    const currentAmount = currentTotals.get(currency) ?? 0n;
    const previousAmount = previousTotals.get(currency) ?? 0n;
    currentAmounts.push(formatAmount(currentAmount, currency));
    previousAmounts.push(formatAmount(previousAmount, currency));

    const difference = currentAmount - previousAmount;
    if (difference > 0n) {
      differences.push(`Больше на ${formatAmount(difference, currency)}`);
    } else if (difference < 0n) {
      differences.push(`Меньше на ${formatAmount(-difference, currency)}`);
    } else {
      differences.push(currencies.length === 1 ? "Без изменений" : `Без изменений (${currency})`);
    }
  }

  reportTotal.textContent = `Итого ${currentAmounts.join(" · ")}`;
  reportPreviousMonth.textContent = `${monthFormat.format(previous)} ${previous.getFullYear()}`;
  reportPreviousTotal.textContent = `Итого ${previousAmounts.join(" · ")}`;
  reportDifference.textContent = differences.join(" · ");
}

function showError(field, message) {
  const hint = document.getElementById(`${field.id}-error`);
  hint.textContent = message;
  hint.hidden = !message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

form.addEventListener("input", (event) => {
  statusMessage.textContent = "";
  if ([amountField, currencyField, categoryField, dateField].includes(event.target)) {
    showError(event.target, "");
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  statusMessage.textContent = "";
  const checks = [
    [amountField, amountError(amountField.value)],
    [currencyField, currencyLabels.has(currencyField.value) ? "" : "Выберите валюту."],
    [categoryField, categories.includes(categoryField.value) ? "" : "Выберите категорию."],
    [dateField, validDate(dateField.value) ? "" : "Укажите правильную дату."],
  ];
  checks.forEach(([field, message]) => showError(field, message));
  const invalid = checks.find(([, message]) => message);
  if (invalid) {
    invalid[0].focus();
    return;
  }
  let expenses;
  try {
    expenses = readExpenses();
  } catch {
    renderMonthlyReport(null);
    return;
  }

  expenses.push({
    amount: Number(amountField.value.trim().replace(/[ \u00a0\u202f]/g, "")),
    currency: currencyField.value,
    category: categoryField.value,
    date: dateField.value,
  });
  try {
    localStorage.setItem(expenseStorageKey, JSON.stringify(expenses));
  } catch {
    statusMessage.textContent = "Не удалось сохранить расход.";
    return;
  }

  amountField.value = "";
  statusMessage.textContent = "Расход добавлен.";
  renderMonthlyReport(expenses);
});

try {
  renderMonthlyReport(readExpenses());
} catch {
  renderMonthlyReport(null);
}
