const display = document.getElementById("display");
const history = document.getElementById("history");
const keypad = document.querySelector(".keypad");

let expression = "";
let justCalculated = false;

const operators = ["+", "−", "×", "÷"];

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  const rounded = Number.parseFloat(value.toPrecision(11));
  return String(rounded);
}

// Calculates an expression without using eval().
function calculate(input) {
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+)|[+−×÷]/g);
  if (!tokens || tokens.join("") !== input.replace(/\s/g, "")) {
    throw new Error("Invalid expression");
  }

  let position = 0;

  function parseNumber() {
    let sign = 1;
    if (tokens[position] === "−") {
      sign = -1;
      position++;
    }
    const token = tokens[position++];
    if (token === undefined || operators.includes(token)) {
      throw new Error("Missing number");
    }
    const number = Number(token);
    if (!Number.isFinite(number)) throw new Error("Invalid number");
    return sign * number;
  }

  function parseTerm() {
    let value = parseNumber();
    while (tokens[position] === "×" || tokens[position] === "÷") {
      const operator = tokens[position++];
      const next = parseNumber();
      if (operator === "÷" && next === 0) throw new Error("Cannot divide by zero");
      value = operator === "×" ? value * next : value / next;
    }
    return value;
  }

  function parseExpression() {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "−") {
      const operator = tokens[position++];
      const next = parseTerm();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  }

  const result = parseExpression();
  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid expression");
  }
  return result;
}

function updateDisplay() {
  if (!expression) {
    display.textContent = "0";
    history.textContent = "";
    return;
  }

  const last = expression.slice(-1);
  if (operators.includes(last)) {
    display.textContent = expression;
    history.textContent = "";
    return;
  }

  try {
    const result = calculate(expression);
    display.textContent = formatNumber(result);
    history.textContent = expression;
  } catch {
    display.textContent = expression;
    history.textContent = "";
  }
}

function appendNumber(number) {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  }

  const parts = expression.split(/[+−×÷]/);
  const current = parts[parts.length - 1];
  if (current === "0" && number !== ".") {
    expression = expression.slice(0, -1) + number;
  } else if (expression.length < 32) {
    expression += number;
  }
  updateDisplay();
}

function appendDecimal() {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  }
  const parts = expression.split(/[+−×÷]/);
  const current = parts[parts.length - 1];
  if (!current.includes(".")) {
    if (!current) expression += "0";
    expression += ".";
  }
  updateDisplay();
}

function appendOperator(operator) {
  if (!expression) {
    if (operator === "−") expression = "−";
    updateDisplay();
    return;
  }

  const last = expression.slice(-1);
  if (operators.includes(last)) {
    expression = expression.slice(0, -1) + operator;
  } else if (expression.length < 32) {
    expression += operator;
  }
  justCalculated = false;
  updateDisplay();
}

function clearCalculator() {
  expression = "";
  justCalculated = false;
  updateDisplay();
}

function toggleSign() {
  if (!expression) {
    expression = "−";
  } else {
    const match = expression.match(/(\d+\.?\d*|\.\d+)$/);
    if (!match) return;
    const start = match.index;
    const before = expression.slice(0, start);
    const number = match[0];
    expression = before.endsWith("−")
      ? before.slice(0, -1) + number
      : before + "−" + number;
  }
  updateDisplay();
}

function applyPercent() {
  const match = expression.match(/(\d+\.?\d*|\.\d+)$/);
  if (!match) return;
  const start = match.index;
  const percentValue = Number(match[0]) / 100;
  expression = expression.slice(0, start) + formatNumber(percentValue);
  updateDisplay();
}

function backspace() {
  if (justCalculated) {
    clearCalculator();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay();
}

function showResult() {
  if (!expression || operators.includes(expression.slice(-1))) return;
  try {
    const result = calculate(expression);
    history.textContent = expression + " =";
    expression = formatNumber(result);
    display.textContent = expression;
    justCalculated = true;
  } catch (error) {
    display.textContent = error.message === "Cannot divide by zero" ? "Error" : "Error";
    history.textContent = "";
    expression = "";
    justCalculated = true;
  }
}

function handleAction(action, value) {
  if (action === "clear") clearCalculator();
  else if (action === "decimal") appendDecimal();
  else if (action === "sign") toggleSign();
  else if (action === "percent") applyPercent();
  else if (action === "equals") showResult();
  else if (value && operators.includes(value)) appendOperator(value);
  else if (value && /^\d$/.test(value)) appendNumber(value);
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  handleAction(button.dataset.action, button.dataset.value);
});

document.addEventListener("keydown", (event) => {
  const keyMap = {
    "*": "×",
    "/": "÷",
    "-": "−",
    "Enter": "equals",
    "=": "equals",
    "Escape": "clear",
    "Backspace": "backspace",
    ".": "decimal"
  };

  if (/^\d$/.test(event.key)) {
    event.preventDefault();
    appendNumber(event.key);
  } else if (operators.includes(keyMap[event.key])) {
    event.preventDefault();
    appendOperator(keyMap[event.key]);
  } else if (keyMap[event.key] === "equals") {
    event.preventDefault();
    showResult();
  } else if (keyMap[event.key] === "clear") {
    clearCalculator();
  } else if (keyMap[event.key] === "backspace") {
    backspace();
  } else if (keyMap[event.key] === "decimal") {
    appendDecimal();
  } else if (event.key === "%") {
    applyPercent();
  }
});
