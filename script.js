"use strict";

const form = document.getElementById("expense-form");
const amountField = document.getElementById("amount");
const categoryField = document.getElementById("category");
const dateField = document.getElementById("date");
const statusMessage = document.getElementById("form-status");
const categories = ["Еда", "Транспорт", "Дом", "Другое"];

const today = new Date();
dateField.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

function amountError(value) {
  const trimmed = value.trim();
  if (!trimmed) return "Введите сумму в тенге.";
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

function showError(field, message) {
  const hint = document.getElementById(`${field.id}-error`);
  hint.textContent = message;
  hint.hidden = !message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

form.addEventListener("input", (event) => {
  statusMessage.textContent = "";
  if ([amountField, categoryField, dateField].includes(event.target)) {
    showError(event.target, "");
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  statusMessage.textContent = "";
  const checks = [
    [amountField, amountError(amountField.value)],
    [categoryField, categories.includes(categoryField.value) ? "" : "Выберите категорию."],
    [dateField, validDate(dateField.value) ? "" : "Укажите правильную дату."],
  ];
  checks.forEach(([field, message]) => showError(field, message));
  const invalid = checks.find(([, message]) => message);
  if (invalid) {
    invalid[0].focus();
    return;
  }
  statusMessage.textContent = "Данные верны";
});
