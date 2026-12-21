"use strict";

const form = document.getElementById("expense-form");
const amountField = document.getElementById("expense-amount");
const currencyField = document.getElementById("expense-currency");
const categoryField = document.getElementById("expense-category");
const dateField = document.getElementById("expense-date");
const statusMessage = document.getElementById("form-status");
const reportSummary = document.getElementById("report-summary");
const reportMonth = document.getElementById("report-month");
const reportTotal = document.getElementById("report-total");
const reportError = document.getElementById("report-error");
const reportCopyButton = document.getElementById("report-copy");
const reportCopyStatus = document.getElementById("report-copy-status");
const reportCopyFallback = document.getElementById("report-copy-fallback");
const reportCopyText = document.getElementById("report-copy-text");
const categories = ["Еда", "Транспорт", "Дом", "Другое"];
const currencyLabels = new Map([["KZT", "₸"], ["USD", "USD"], ["EUR", "EUR"], ["RUB", "RUB"]]);
const expenseStorageKey = "rasxody.expenses.v1";
const numberFormat = new Intl.NumberFormat("ru-RU");
const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "long" });
// Храним итог в целых долях, чтобы складывать суммы без округления.
const amountFractionDigits = 16;
const amountScale = 10n ** BigInt(amountFractionDigits);

function localMonth(date) {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

const today = new Date();
dateField.value = `${localMonth(today)}-${String(today.getDate()).padStart(2, "0")}`;

function parseAmount(value) {
  const trimmed = value.trim();
  // Пробелы допускаются только как разделители групп из трёх цифр.
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:[ \u00a0\u202f][0-9]{3})+)(?:[.,][0-9]+)?$/.test(trimmed)) {
    return NaN;
  }
  return Number(trimmed.replace(/[ \u00a0\u202f]/g, "").replace(",", "."));
}

function amountError(amount) {
  if (Number.isNaN(amount) || amount < 1 || amount > 10_000_000) {
    return "Введите сумму от 1 до 10 000 000";
  }
  return "";
}

function scaledAmount(amount) {
  const [whole, fraction = ""] = String(amount).split(".");
  return BigInt(whole) * amountScale + BigInt(fraction.padEnd(amountFractionDigits, "0"));
}

function formatTotal(total) {
  const whole = numberFormat.format(total / amountScale);
  const fraction = String(total % amountScale).padStart(amountFractionDigits, "0").replace(/0+$/, "");
  return fraction ? `${whole},${fraction}` : whole;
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
    expense && Number.isFinite(expense.amount) && expense.amount >= 1 &&
    expense.amount <= Number.MAX_SAFE_INTEGER &&
    typeof expense.category === "string" && expense.category.trim() &&
    typeof expense.date === "string" && validDate(expense.date) &&
    currencyLabels.has(expense.currency ?? "KZT")
  )) {
    throw new Error("Invalid saved expenses");
  }
  return expenses;
}

function renderMonthTotal(expenses) {
  const now = new Date();
  const month = localMonth(now);
  reportMonth.textContent = `${monthFormat.format(now)} ${now.getFullYear()}`;
  reportError.hidden = expenses !== null;
  reportCopyButton.disabled = expenses === null;
  reportCopyStatus.textContent = "";
  reportCopyFallback.hidden = true;
  reportCopyText.value = "";
  if (expenses === null) {
    reportTotal.textContent = "";
    return;
  }

  const totals = new Map();
  for (const expense of expenses) {
    if (expense.date.slice(0, 7) !== month) continue;
    const currency = expense.currency ?? "KZT";
    totals.set(currency, (totals.get(currency) ?? 0n) + scaledAmount(expense.amount));
  }
  const amounts = [];
  for (const [currency, label] of currencyLabels) {
    if (totals.has(currency)) amounts.push(`${formatTotal(totals.get(currency))} ${label}`);
  }
  reportTotal.textContent = `Итого ${amounts.join(" · ") || "0 ₸"}`;
}

reportCopyButton.addEventListener("click", async () => {
  const summary = reportSummary.innerText.trim();
  reportCopyStatus.textContent = "";
  reportCopyFallback.hidden = true;
  reportCopyText.value = "";

  try {
    await navigator.clipboard.writeText(summary);
  } catch {
    if (reportCopyButton.disabled || reportSummary.innerText.trim() !== summary) return;
    reportCopyStatus.textContent = "Не удалось скопировать автоматически.";
    reportCopyText.value = summary;
    reportCopyFallback.hidden = false;
    reportCopyText.focus();
    reportCopyText.select();
    return;
  }

  if (!reportCopyButton.disabled && reportSummary.innerText.trim() === summary) {
    reportCopyStatus.textContent = "Отчёт скопирован";
  }
});

function showError(field, message) {
  const hint = document.getElementById(`${field.id}-error`);
  hint.textContent = message;
  hint.hidden = !message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

form.addEventListener("input", (event) => {
  statusMessage.textContent = "";
  if (event.target === amountField && amountField.getAttribute("aria-invalid") === "true") {
    showError(amountField, amountError(parseAmount(amountField.value)));
  } else if ([currencyField, categoryField, dateField].includes(event.target)) {
    showError(event.target, "");
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  statusMessage.textContent = "";
  const amount = parseAmount(amountField.value);
  const checks = [
    [amountField, amountError(amount)],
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
    renderMonthTotal(null);
    return;
  }

  expenses.push({
    amount,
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
  renderMonthTotal(expenses);
});

try {
  renderMonthTotal(readExpenses());
} catch {
  renderMonthTotal(null);
}
