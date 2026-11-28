// Simple calculator state
let displayValue = "0";
let storedValue = null;
let pendingOperator = null;
let shouldResetDisplay = false;

const display = document.getElementById("display");
const keys = document.querySelector(".keys");

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  return String(parseFloat(value.toPrecision(12)));
}

function updateDisplay() {
  display.textContent = displayValue;
}

function updateOperatorHighlight() {
  document.querySelectorAll("[data-operator]").forEach((button) => {
    button.classList.toggle(
      "is-active",
      pendingOperator !== null && button.dataset.operator === pendingOperator
    );
  });
}

function calculate(a, b, operator) {
  switch (operator) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function reset() {
  displayValue = "0";
  storedValue = null;
  pendingOperator = null;
  shouldResetDisplay = false;
  updateDisplay();
  updateOperatorHighlight();
}

function inputNumber(digit) {
  if (shouldResetDisplay || displayValue === "Error") {
    displayValue = digit;
    shouldResetDisplay = false;
  } else if (digit === "0" && displayValue === "0") {
    return;
  } else if (displayValue === "0" && digit !== ".") {
    displayValue = digit;
  } else {
    displayValue += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (shouldResetDisplay || displayValue === "Error") {
    displayValue = "0.";
    shouldResetDisplay = false;
  } else if (!displayValue.includes(".")) {
    displayValue += ".";
  }
  updateDisplay();
}

function inputOperator(operator) {
  const current = parseFloat(displayValue);

  if (pendingOperator !== null && !shouldResetDisplay && !isNaN(current)) {
    const result = calculate(storedValue, current, pendingOperator);
    if (!Number.isFinite(result)) {
      reset();
      displayValue = "Error";
      updateDisplay();
      return;
    }
    displayValue = formatNumber(result);
    storedValue = result;
  } else {
    storedValue = isNaN(current) ? 0 : current;
  }

  pendingOperator = operator;
  shouldResetDisplay = true;
  updateDisplay();
  updateOperatorHighlight();
}

function equals() {
  if (pendingOperator === null) return;

  const current = parseFloat(displayValue);
  const result = calculate(storedValue, current, pendingOperator);

  storedValue = null;
  pendingOperator = null;
  shouldResetDisplay = true;

  displayValue = Number.isFinite(result) ? formatNumber(result) : "Error";
  updateDisplay();
  updateOperatorHighlight();
}

function backspace() {
  if (shouldResetDisplay || displayValue === "Error") {
    displayValue = "0";
    shouldResetDisplay = false;
  } else if (displayValue.length > 1) {
    displayValue = displayValue.slice(0, -1);
    if (displayValue === "-" || displayValue === "") displayValue = "0";
  } else {
    displayValue = "0";
  }
  updateDisplay();
}

function percent() {
  const value = parseFloat(displayValue);
  displayValue = Number.isFinite(value) ? formatNumber(value / 100) : "Error";
  shouldResetDisplay = true;
  updateDisplay();
}

// Delegate clicks from the button grid
keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    button.dataset.number === "." ? inputDecimal() : inputNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    inputOperator(button.dataset.operator);
  } else {
    switch (button.dataset.action) {
      case "clear": reset(); break;
      case "equals": equals(); break;
      case "backspace": backspace(); break;
      case "percent": percent(); break;
    }
  }
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    inputNumber(key);
  } else if (key === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(key)) {
    inputOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    equals();
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    reset();
  } else if (key === "Backspace" || key === "Delete") {
    backspace();
  } else if (key === "%") {
    percent();
  }
});

updateDisplay();
updateOperatorHighlight();
