// Simple calculator logic
const previousOperandText = document.getElementById('previousOperand');
const currentOperandText = document.getElementById('currentOperand');
const numberButtons = document.querySelectorAll('.btn.number');
const operatorButtons = document.querySelectorAll('.btn.operator');
const clearButton = document.querySelector('[data-action="clear"]');
const deleteButton = document.querySelector('[data-action="delete"]');
const equalsButton = document.querySelector('[data-action="="]');

let currentOperand = '';
let previousOperand = '';
let operation = undefined;

function formatDisplayNumber(number) {
  if (number === '') return '';
  // Avoid converting to locale string until after decimal handling
  const [intPart, decPart] = number.split('.');
  const intDisplay = parseFloat(intPart).toLocaleString(undefined, {maximumFractionDigits: 0});
  if (decPart != null) return `${intDisplay}.${decPart}`;
  return intDisplay;
}

function updateDisplay() {
  currentOperandText.textContent = currentOperand === '' ? '0' : formatDisplayNumber(currentOperand);
  previousOperandText.textContent = operation ? `${formatDisplayNumber(previousOperand)} ${symbolForOperation(operation)}` : '';
}

function appendNumber(number) {
  if (number === '.' && currentOperand.includes('.')) return;
  // Prevent leading multiple zeros like "00"
  if (number === '0' && currentOperand === '0') return;
  if (number !== '.' && currentOperand === '0') currentOperand = number;
  else currentOperand = currentOperand.toString() + number.toString();
}

function chooseOperation(op) {
  if (currentOperand === '') {
    // allow changing operator after choosing previous
    if (previousOperand !== '') operation = op;
    return;
  }
  if (previousOperand !== '') {
    compute();
  }
  operation = op;
  previousOperand = currentOperand;
  currentOperand = '';
}

function compute() {
  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);
  if (isNaN(prev) || isNaN(current)) return;
  let computation;
  switch (operation) {
    case '+': computation = prev + current; break;
    case '-': computation = prev - current; break;
    case '*': computation = prev * current; break;
    case '/': computation = current === 0 ? 'Error' : prev / current; break;
    default: return;
  }
  currentOperand = computation === 'Error' ? 'Error' : roundResult(computation).toString();
  operation = undefined;
  previousOperand = '';
}

function roundResult(num) {
  // Avoid long floating point tails
  return Math.round(num * 1e12) / 1e12;
}

function clearAll() {
  currentOperand = '';
  previousOperand = '';
  operation = undefined;
}

function deleteDigit() {
  if (currentOperand === 'Error') { currentOperand = ''; return; }
  currentOperand = currentOperand.toString().slice(0, -1);
}

function symbolForOperation(op) {
  if (op === '*') return '×';
  if (op === '/') return '÷';
  if (op === '-') return '−';
  return op;
}

/* Event listeners */
numberButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    appendNumber(btn.dataset.number);
    updateDisplay();
  });
});

operatorButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    chooseOperation(btn.dataset.action);
    updateDisplay();
  });
});

equalsButton.addEventListener('click', () => {
  compute();
  updateDisplay();
});

clearButton.addEventListener('click', () => {
  clearAll();
  updateDisplay();
});

deleteButton.addEventListener('click', () => {
  deleteDigit();
  updateDisplay();
});

/* Keyboard support */
window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
    appendNumber(e.key);
    updateDisplay();
    return;
  }

  if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
    chooseOperation(e.key);
    updateDisplay();
    return;
  }

  if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    compute();
    updateDisplay();
    return;
  }

  if (e.key === 'Backspace') {
    deleteDigit();
    updateDisplay();
    return;
  }

  if (e.key === 'Escape') {
    clearAll();
    updateDisplay();
    return;
  }
});

// initialize
updateDisplay();