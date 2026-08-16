const screen = document.getElementById("screen");
const previous = document.getElementById("previous");
const memoryText = document.getElementById("memory");
const angleText = document.getElementById("angle");

let exp = "";
let ans = 0;
let memory = 0;
let angle = "DEG";
let history = [];
let calculated = false;


// -----------------------------
// Display
// -----------------------------

function show() {
    screen.value = exp || "0";
    angleText.textContent = angle;
    memoryText.textContent = Number(memory.toFixed(10));
}


// -----------------------------
// Add input
// -----------------------------

function add(value) {

    if (calculated) {

        if (
            /[0-9.]/.test(value) ||
            value === "("
        ) {
            exp = "";
        }

        calculated = false;
    }

    exp += value;
    show();
}


// -----------------------------
// Calculate
// -----------------------------

function calculate() {

    if (!exp) return;

    try {

        let text = exp
            .replaceAll("π", "Math.PI")
            .replaceAll("ANS", ans)
            .replace(/\be\b/g, "Math.E")
            .replaceAll("^", "**")
            .replaceAll("sqrt", "Math.sqrt")
            .replaceAll("log", "Math.log10")
            .replaceAll("ln", "Math.log");

        // Trigonometry
        text = text
            .replace(/sin\(/g, "sin(")
            .replace(/cos\(/g, "cos(")
            .replace(/tan\(/g, "tan(");


        // Factorial
        text = text.replace(
            /(\d+(?:\.\d+)?)!/g,
            "fact($1)"
        );


        // Percent
        text = text.replace(
            /(\d+(?:\.\d+)?)%/g,
            "($1/100)"
        );


        // Safe calculation
        const result = Function(
            "Math",
            "fact",
            "sin",
            "cos",
            "tan",
            `"use strict"; return (${text})`
        )(
            Math,
            factorial,
            sin,
            cos,
            tan
        );


        if (!Number.isFinite(result)) {
            throw new Error();
        }


        ans = result;

        previous.textContent =
            exp + " =";

        exp = format(result);

        calculated = true;

        addHistory(
            previous.textContent,
            exp
        );

        show();

    } catch {

        screen.value = "Error";

        setTimeout(() => {

            exp = "";
            show();

        }, 800);
    }
}


// -----------------------------
// Factorial
// -----------------------------

function factorial(n) {

    if (
        n < 0 ||
        !Number.isInteger(n) ||
        n > 170
    ) {
        throw new Error();
    }

    let result = 1;

    for (let i = 2; i <= n; i++) {
        result *= i;
    }

    return result;
}


// -----------------------------
// Trigonometry
// -----------------------------

function toRad(x) {

    return angle === "DEG"
        ? x * Math.PI / 180
        : x;
}


function sin(x) {
    return Math.sin(toRad(x));
}


function cos(x) {
    return Math.cos(toRad(x));
}


function tan(x) {

    let c = Math.cos(toRad(x));

    if (Math.abs(c) < 1e-12) {
        throw new Error();
    }

    return Math.tan(toRad(x));
}


// -----------------------------
// Format result
// -----------------------------

function format(value) {

    if (Math.abs(value) < 1e-12) {
        value = 0;
    }

    return Number(
        value.toPrecision(12)
    ).toString();
}


// -----------------------------
// Delete
// -----------------------------

function removeLast() {

    exp = exp.slice(0, -1);

    calculated = false;

    show();
}


// -----------------------------
// Clear
// -----------------------------

function clear() {

    exp = "";

    previous.textContent = "";

    calculated = false;

    show();
}


// -----------------------------
// x²
// -----------------------------

document.getElementById("square")
    .onclick = () => {

        if (!exp) return;

        exp = `(${exp})^2`;

        calculated = false;

        show();
    };


// -----------------------------
// 1/x
// -----------------------------

document.getElementById("inverse")
    .onclick = () => {

        if (!exp) return;

        exp = `1/(${exp})`;

        calculated = false;

        show();
    };


// -----------------------------
// DEG / RAD
// -----------------------------

document.getElementById("deg")
    .onclick = () => {

        angle = "DEG";

        setMode("deg");

        show();
    };


document.getElementById("rad")
    .onclick = () => {

        angle = "RAD";

        setMode("rad");

        show();
    };


function setMode(id) {

    document
        .querySelectorAll(".mode")
        .forEach(btn =>
            btn.classList.remove("active")
        );

    document
        .getElementById(id)
        .classList.add("active");
}


// -----------------------------
// Memory
// -----------------------------

function memoryValue() {

    try {
        return Function(
            `"use strict"; return (${exp})`
        )();
    } catch {
        return ans;
    }
}


document
    .querySelectorAll(".memory")
    .forEach(btn => {

        btn.onclick = () => {

            const key = btn.dataset.key;

            if (key === "MC") {
                memory = 0;
            }

            if (key === "MR") {
                exp += memory;
            }

            if (key === "M+") {
                memory += memoryValue();
            }

            if (key === "M-") {
                memory -= memoryValue();
            }

            show();
        };
    });


// -----------------------------
// Button input
// -----------------------------

document
    .querySelectorAll("[data-key]")
    .forEach(btn => {

        btn.onclick = () => {

            add(btn.dataset.key);
        };
    });


// -----------------------------
// Main buttons
// -----------------------------

document.getElementById("equal")
    .onclick = calculate;

document.getElementById("clear")
    .onclick = clear;

document.getElementById("delete")
    .onclick = removeLast;


// -----------------------------
// History
// -----------------------------

const historyPanel =
    document.getElementById("historyPanel");

const historyList =
    document.getElementById("historyList");


function addHistory(expression, result) {

    history.unshift({
        expression,
        result
    });

    if (history.length > 15) {
        history.pop();
    }

    showHistory();
}


function showHistory() {

    historyList.innerHTML = "";

    history.forEach(item => {

        const div =
            document.createElement("div");

        div.className =
            "history-item";

        div.textContent =
            `${item.expression} ${item.result}`;

        div.onclick = () => {

            exp = item.result;

            calculated = false;

            show();
        };

        historyList.appendChild(div);
    });
}


document.getElementById("historyBtn")
    .onclick = () => {

        historyPanel.classList.toggle(
            "hidden"
        );
    };


document.getElementById("clearHistory")
    .onclick = () => {

        history = [];

        showHistory();
    };


// -----------------------------
// Keyboard
// -----------------------------

document.addEventListener(
    "keydown",
    e => {

        if (
            /^[0-9.]$/.test(e.key) ||
            "+-*/^()%".includes(e.key)
        ) {

            add(e.key);

            return;
        }


        if (e.key === "Enter") {

            e.preventDefault();

            calculate();

            return;
        }


        if (e.key === "Backspace") {

            removeLast();

            return;
        }


        if (e.key === "Escape") {

            clear();

            return;
        }
    }
);


// Start
show();