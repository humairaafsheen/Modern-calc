
// Get HTML elements
const display = document.getElementById("display");
const previous = document.getElementById("previous");
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

// Calculator variables
let currentValue = "0";
let firstNumber = null;
let selectedOperator = null;
let waitingForSecond = false;
let justCalculated = false;

// History
let calculationHistory = [];

// Update display
function updateDisplay() {
    display.textContent = currentValue;
}

// Clear calculator
function clearCalculator() {
    currentValue = "0";
    firstNumber = null;
    selectedOperator = null;
    waitingForSecond = false;
    justCalculated = false;

    previous.textContent = "Ready to calculate";
    updateDisplay();
}

// Enter number
function enterNumber(number) {
    if (currentValue === "Error") {
        clearCalculator();
    }

    if (waitingForSecond || justCalculated) {
        currentValue = number;
        waitingForSecond = false;
        justCalculated = false;
    } else {
        currentValue =
            currentValue === "0"
                ? number
                : currentValue + number;
    }

    updateDisplay();
}

// Enter decimal
function enterDecimal() {
    if (currentValue === "Error") {
        clearCalculator();
    }

    if (waitingForSecond || justCalculated) {
        currentValue = "0.";
        waitingForSecond = false;
        justCalculated = false;
    } else if (!currentValue.includes(".")) {
        currentValue += ".";
    }

    updateDisplay();
}

// Perform calculation
function performCalculation(a, b, operator) {
    switch (operator) {
        case "+":
            return a + b;

        case "-":
            return a - b;

        case "*":
            return a * b;

        case "/":
            if (b === 0) {
                throw new Error("Cannot divide by zero");
            }
            return a / b;

        default:
            return b;
    }
}

// Select operator
function chooseOperator(nextOperator) {
    if (currentValue === "Error") return;

    const inputValue = Number(currentValue);

    if (selectedOperator && !waitingForSecond) {
        const result = performCalculation(
            firstNumber,
            inputValue,
            selectedOperator
        );

        currentValue = String(Number(result.toPrecision(12)));
        firstNumber = Number(currentValue);
        updateDisplay();
    } else {
        firstNumber = inputValue;
    }

    selectedOperator = nextOperator;
    waitingForSecond = true;
    justCalculated = false;

    previous.textContent =
        `${firstNumber} ${nextOperator}`;
}

// Equals button
function calculate() {
    if (
        selectedOperator === null ||
        waitingForSecond ||
        currentValue === "Error"
    ) {
        return;
    }

    const secondNumber = Number(currentValue);
    const oldOperator = selectedOperator;
    const expression =
        `${firstNumber} ${oldOperator} ${secondNumber}`;

    try {
        const result = performCalculation(
            firstNumber,
            secondNumber,
            oldOperator
        );

        const finalResult = Number(result.toPrecision(12));

        if (!Number.isFinite(finalResult)) {
            throw new Error("Invalid result");
        }

        currentValue = String(finalResult);

        previous.textContent = expression + " =";

        // Add to history
        calculationHistory.unshift({
            expression: expression,
            result: finalResult
        });

        calculationHistory = calculationHistory.slice(0, 20);

        updateHistory();

        firstNumber = null;
        selectedOperator = null;
        waitingForSecond = false;
        justCalculated = true;

        updateDisplay();

    } catch (error) {
        currentValue = "Error";
        previous.textContent = error.message;

        firstNumber = null;
        selectedOperator = null;
        waitingForSecond = false;
        justCalculated = false;

        updateDisplay();
    }
}

// Delete last digit
function deleteNumber() {
    if (currentValue === "Error") {
        clearCalculator();
        return;
    }

    if (waitingForSecond || justCalculated) {
        return;
    }

    currentValue =
        currentValue.length > 1
            ? currentValue.slice(0, -1)
            : "0";

    if (currentValue === "-") {
        currentValue = "0";
    }

    updateDisplay();
}

// Change positive/negative
function changeSign() {
    if (currentValue === "Error") return;

    if (Number(currentValue) !== 0) {
        currentValue = String(-Number(currentValue));
        updateDisplay();
    }
}

// Percentage
function calculatePercentage() {
    if (currentValue === "Error") return;

    currentValue = String(Number(currentValue) / 100);
    updateDisplay();
}

// Update calculation history
function updateHistory() {
    historyList.replaceChildren();

    if (calculationHistory.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No calculations yet.";
        historyList.appendChild(item);
        return;
    }

    calculationHistory.forEach(entry => {
        const item = document.createElement("li");

        const expression = document.createElement("span");
        const result = document.createElement("strong");

        expression.textContent = entry.expression;
        result.textContent = entry.result;

        item.append(expression, result);
        historyList.appendChild(item);
    });
}

// Handle all calculator button clicks
document.querySelector(".buttons").addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    // Number button
    if (button.hasAttribute("data-number")) {
        enterNumber(button.dataset.number);
        return;
    }

    // Operator button
    if (button.hasAttribute("data-operator")) {
        chooseOperator(button.dataset.operator);
        return;
    }

    // Other buttons
    const action = button.dataset.action;

    switch (action) {
        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteNumber();
            break;

        case "decimal":
            enterDecimal();
            break;

        case "sign":
            changeSign();
            break;

        case "percent":
            calculatePercentage();
            break;

        case "equals":
            calculate();
            break;
    }
});

// Clear history
clearHistoryButton.addEventListener("click", function() {
    calculationHistory = [];
    updateHistory();
});

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        enterNumber(key);
    } else if (key === ".") {
        enterDecimal();
    } else if (["+", "-", "*", "/"].includes(key)) {
        chooseOperator(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        deleteNumber();
    } else if (key === "Escape") {
        clearCalculator();
    } else if (key === "%") {
        calculatePercentage();
    }
});

// Initial display
updateDisplay();
updateHistory();

console.log("Modern Calculator 2.0 is ready!");
