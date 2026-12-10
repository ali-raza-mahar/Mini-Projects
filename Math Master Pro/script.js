const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const historyDisplay = document.getElementById("history");
const modeBtn = document.getElementById("modeBtn");

let expression = "";
let answer = 0;
let degreeMode = true;
let justCalculated = false;


// Display update
function updateDisplay() {
    expressionDisplay.textContent = expression || "0";
    modeBtn.textContent = degreeMode ? "DEG" : "RAD";
}


// Insert values into expression
function insertValue(value) {
    const isOperator = ["+", "-", "*", "/", "^", "%"].includes(value);

    if (justCalculated) {
        if (!isOperator && value !== "!") {
            expression = "";
        }
        justCalculated = false;
    }

    // Add multiplication when needed
    const startsWithFunction =
        /^(sin|cos|tan|asin|acos|atan|log|ln|sqrt|cbrt|abs|nPr|nCr|pi|e|\()/.test(value);

    const endsWithValue = /[0-9)e!]$/.test(expression);

    if (startsWithFunction && endsWithValue) {
        expression += "*";
    }

    expression += value;
    updateDisplay();
}


// Clear everything
function clearCalculator() {
    expression = "";
    resultDisplay.textContent = "0";
    historyDisplay.textContent = "Ready";
    justCalculated = false;
    updateDisplay();
}


// Delete last character
function deleteLast() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}


// Factorial
function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("Factorial needs an integer from 0 to 170");
    }

    let result = 1;

    for (let i = 2; i <= n; i++) {
        result *= i;
    }

    return result;
}


// Permutation
function permutation(n, r) {
    if (
        !Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 || r < 0 || r > n
    ) {
        throw new Error("Invalid nPr values");
    }

    return factorial(n) / factorial(n - r);
}


// Combination
function combination(n, r) {
    if (
        !Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 || r < 0 || r > n
    ) {
        throw new Error("Invalid nCr values");
    }

    return factorial(n) / (factorial(r) * factorial(n - r));
}


// Calculate expression
function calculate() {
    if (!expression.trim()) {
        return;
    }

    // Check Math.js library
    if (typeof math === "undefined") {
        resultDisplay.textContent = "Library not loaded";
        historyDisplay.textContent = "Check internet connection";
        console.error("Math.js library is not loaded.");
        return;
    }

    try {
        // Automatically close unfinished brackets
        let finalExpression = expression;

        const openBrackets = (finalExpression.match(/\(/g) || []).length;
        const closeBrackets = (finalExpression.match(/\)/g) || []).length;

        if (openBrackets > closeBrackets) {
            finalExpression += ")".repeat(openBrackets - closeBrackets);
        }

        // Degree and radian conversion
        const toRadians = value => value * Math.PI / 180;
        const toDegrees = value => value * 180 / Math.PI;

        // Mathematical functions
        const scope = {
            Ans: answer,

            sin: x => Math.sin(degreeMode ? toRadians(x) : x),
            cos: x => Math.cos(degreeMode ? toRadians(x) : x),
            tan: x => Math.tan(degreeMode ? toRadians(x) : x),

            asin: x => degreeMode
                ? toDegrees(Math.asin(x))
                : Math.asin(x),

            acos: x => degreeMode
                ? toDegrees(Math.acos(x))
                : Math.acos(x),

            atan: x => degreeMode
                ? toDegrees(Math.atan(x))
                : Math.atan(x),

            sqrt: Math.sqrt,
            cbrt: Math.cbrt,
            log: Math.log10,
            ln: Math.log,
            abs: Math.abs,

            nPr: permutation,
            nCr: combination
        };

        // Perform calculation
        const result = math.evaluate(finalExpression, scope);

        // Only real finite numbers are displayed
        if (typeof result !== "number" || !Number.isFinite(result)) {
            throw new Error("Result is not a real finite number");
        }

        // Save answer
        answer = result;

        // Format result
        const formattedResult =
            Number(result.toPrecision(12)).toString();

        historyDisplay.textContent = finalExpression + " =";
        resultDisplay.textContent = formattedResult;

        // Keep result for next calculation
        expression = formattedResult;
        justCalculated = true;

        updateDisplay();

    } catch (error) {
        resultDisplay.textContent = "Invalid Expression";
        historyDisplay.textContent = "Please check your calculation";

        console.error("Calculator error:", error);
    }
}


// Handle all calculator buttons
document.querySelector(".buttons").addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
        insertValue(value);
        return;
    }

    switch (action) {

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteLast();
            break;

        case "calculate":
            calculate();
            break;

        case "answer":
            insertValue("Ans");
            break;
    }
});


// DEG / RAD button
modeBtn.addEventListener("click", function() {
    degreeMode = !degreeMode;
    updateDisplay();
});


// Keyboard support
document.addEventListener("keydown", function(event) {

    const key = event.key;

    // Numbers
    if (/^[0-9]$/.test(key)) {
        insertValue(key);
    }

    // Decimal point
    else if (key === ".") {
        insertValue(".");
    }

    // Mathematical operators
    else if (["+", "-", "*", "/", "^", "%", "(", ")"].includes(key)) {
        insertValue(key);
    }

    // Comma for nPr and nCr
    else if (key === ",") {
        insertValue(",");
    }

    // Factorial
    else if (key === "!") {
        insertValue("!");
    }

    // Calculate
    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    // Delete
    else if (key === "Backspace") {
        deleteLast();
    }

    // Clear
    else if (key === "Escape") {
        clearCalculator();
    }
});


// Initial display
updateDisplay();
