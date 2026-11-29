// ======================================
// 1. HTML Elements নির্বাচন
// ======================================

const display = document.querySelector('#display'); // Calculator Screen
const history = document.querySelector('#history'); // হিসাবের History
const buttons = document.querySelector('.buttons'); // সব Button
const modeText = document.querySelector('#mode'); // DEG / RAD
const shiftText = document.querySelector('#shift'); // SHIFT Status
const alphaText = document.querySelector('#alpha'); // ALPHA Status


// ======================================
// 2. Variables
// ======================================

let currentInput = '0'; // বর্তমান সংখ্যা
let expression = ''; // সম্পূর্ণ হিসাব
let lastAnswer = 0; // আগের উত্তর
let memory = 0; // Memory Value

let waitingForNumber = true; // নতুন সংখ্যা লেখার অপেক্ষা
let shiftOn = false; // SHIFT চালু কি না
let alphaOn = false; // ALPHA চালু কি না
let degreeMode = true; // DEG অথবা RAD


// ======================================
// 3. Display Update
// ======================================

function updateDisplay() {

    display.value = expression + currentInput; // Expression ও সংখ্যা দেখাবে

}


// ======================================
// 4. Number Input
// ======================================

function inputNumber(number) {

    if (currentInput === 'Error') {
        currentInput = '0';
        expression = '';
    }

    if (waitingForNumber) {

        currentInput = number === '.' ? '0.' : number;
        waitingForNumber = false;

    } else {

        if (number === '.' && currentInput.includes('.')) return;

        currentInput += number;

    }

    updateDisplay();

}


// ======================================
// 5. Operator Selection
// ======================================

function chooseOperator(operator) {

    if (currentInput === 'Error') return;

    // আগের Operator পরিবর্তন করবে
    if (waitingForNumber && expression !== '') {

        expression = expression.slice(0, -1);

    } else {

        expression += currentInput;

    }

    expression += operator; // +, -, *, / যোগ করবে

    currentInput = ''; // পরের সংখ্যার জন্য Screen প্রস্তুত

    waitingForNumber = true;

    updateDisplay(); // Display-তে Operator দেখাবে

}


// ======================================
// 6. Mathematical Expression Parser
// ======================================

function calculateExpression(input) {

    const tokens = input.match(/\d+(?:\.\d*)?|\.\d+|[+\-*/^()]/g);

    // ভুল Expression চেক করবে
    if (!tokens || tokens.join('') !== input) {
        throw new Error('Invalid Expression');
    }

    let position = 0; // কোন Token পড়ছে তা রাখবে

    // Number ও Bracket Handle
    function primary() {

        const token = tokens[position++];

        if (token === '(') {

            const result = addSubtract();

            if (tokens[position++] !== ')') {
                throw new Error('Bracket Error');
            }

            return result;

        }

        const number = Number(token);

        if (!Number.isFinite(number)) {
            throw new Error('Invalid Number');
        }

        return number;

    }

    // Positive ও Negative Number
    function unary() {

        if (tokens[position] === '-') {
            position++;
            return -unary();
        }

        if (tokens[position] === '+') {
            position++;
            return unary();
        }

        return primary();

    }

    // Power Calculation
    function power() {

        let result = unary();

        if (tokens[position] === '^') {

            position++;
            result = Math.pow(result, power());

        }

        return result;

    }

    // Multiplication ও Division
    function multiplyDivide() {

        let result = power();

        while (tokens[position] === '*' || tokens[position] === '/') {

            const operator = tokens[position++];
            const next = power();

            if (operator === '*') {
                result *= next;
            } else {
                result /= next;
            }

        }

        return result;

    }

    // Addition ও Subtraction
    function addSubtract() {

        let result = multiplyDivide();

        while (tokens[position] === '+' || tokens[position] === '-') {

            const operator = tokens[position++];
            const next = multiplyDivide();

            if (operator === '+') {
                result += next;
            } else {
                result -= next;
            }

        }

        return result;

    }

    const result = addSubtract();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error('Math Error');
    }

    return result;

}


// ======================================
// 7. Calculate Button
// ======================================

function calculate() {

    try {

        if (currentInput === '') return;

        const fullExpression = expression + currentInput;

        const result = calculateExpression(fullExpression);

        history.textContent = fullExpression + ' ='; // History দেখাবে

        currentInput = String(Number(result.toPrecision(12)));

        lastAnswer = Number(currentInput); // উত্তর Save করবে

        expression = '';

        waitingForNumber = true;

        updateDisplay();

    } catch (error) {

        currentInput = 'Error';
        expression = '';
        waitingForNumber = true;

        updateDisplay();

    }

}


// ======================================
// 8. Scientific Functions
// ======================================

function scientificFunction(type) {

    const number = Number(currentInput);

    let result;

    // DEG হলে Degree থেকে Radian
    const angle = degreeMode ? number * Math.PI / 180 : number;

    switch (type) {

        case 'square':
            result = Math.pow(number, 2);
            break;

        case 'sqrt':
            result = Math.sqrt(number);
            break;

        case 'inverse':
            result = 1 / number;
            break;

        case 'power':
            chooseOperator('^');
            return;

        case 'sin':
            result = Math.sin(angle);
            break;

        case 'cos':
            result = Math.cos(angle);
            break;

        case 'tan':
            result = Math.tan(angle);
            break;

        case 'asin':
            result = Math.asin(number);
            if (degreeMode) result *= 180 / Math.PI;
            break;

        case 'acos':
            result = Math.acos(number);
            if (degreeMode) result *= 180 / Math.PI;
            break;

        case 'atan':
            result = Math.atan(number);
            if (degreeMode) result *= 180 / Math.PI;
            break;

        case 'log':
            result = Math.log10(number);
            break;

        case 'ln':
            result = Math.log(number);
            break;

        case 'factorial':

            result = 1;

            if (number < 0 || !Number.isInteger(number) || number > 170) {
                result = NaN;
                break;
            }

            for (let i = 1; i <= number; i++) {
                result *= i;
            }

            break;

        case 'pi':
            result = Math.PI;
            break;

        case 'e':
            result = Math.E;
            break;

        default:
            return;

    }

    if (!Number.isFinite(result)) {
        currentInput = 'Error';
    } else {
        currentInput = String(Number(result.toPrecision(12)));
    }

    waitingForNumber = true;

    updateDisplay();

}


// ======================================
// 9. Clear Function
// ======================================

function clearCalculator() {

    currentInput = '0';
    expression = '';

    waitingForNumber = true;

    history.textContent = '';

    updateDisplay();

}


// ======================================
// 10. Delete Function
// ======================================

function deleteNumber() {

    if (currentInput === 'Error') {
        clearCalculator();
        return;
    }

    if (waitingForNumber && expression !== '') {

        expression = expression.slice(0, -1);

    } else {

        currentInput = currentInput.slice(0, -1);

        if (currentInput === '' || currentInput === '-') {
            currentInput = '0';
            waitingForNumber = true;
        }

    }

    updateDisplay();

}


// ======================================
// 11. Sign Change
// ======================================

function changeSign() {

    currentInput = String(Number(currentInput) * -1);

    updateDisplay();

}


// ======================================
// 12. Button Event Listener
// ======================================

buttons.addEventListener('click', function(event) {

    const button = event.target.closest('button');

    if (!button) return;

    // Number Button
    if (button.dataset.number !== undefined) {
        inputNumber(button.dataset.number);
    }

    // Operator Button
    if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    }

    // Scientific Button
    if (button.dataset.scientific) {
        scientificFunction(button.dataset.scientific);
    }

    // Action Button
    switch (button.dataset.action) {

        case 'clear':
        case 'on':
            clearCalculator();
            break;

        case 'delete':
            deleteNumber();
            break;

        case 'calculate':
            calculate();
            break;

        case 'sign':
            changeSign();
            break;

        case 'shift':

            shiftOn = !shiftOn;

            shiftText.textContent = shiftOn ? 'SHIFT ON' : 'SHIFT OFF';

            break;

        case 'alpha':

            alphaOn = !alphaOn;

            alphaText.textContent = alphaOn ? 'ALPHA ON' : 'ALPHA OFF';

            break;

        case 'mode':

            degreeMode = !degreeMode;

            modeText.textContent = degreeMode ? 'DEG' : 'RAD';

            break;

        case 'answer':

            currentInput = String(lastAnswer);
            waitingForNumber = false;

            updateDisplay();

            break;

        case 'memory-plus':

            memory += Number(currentInput);

            break;

        case 'memory-minus':

            memory -= Number(currentInput);

            break;

        case 'left-bracket':

            expression += '(';
            currentInput = '';
            waitingForNumber = true;

            updateDisplay();

            break;

        case 'right-bracket':

            if (!waitingForNumber) {

                expression += currentInput + ')';
                currentInput = '';
                waitingForNumber = true;

                updateDisplay();

            }

            break;

        case 'replay':

            history.textContent = expression + currentInput;

            break;

    }

});


// ======================================
// 13. Initial Display
// ======================================

updateDisplay(); // Calculator চালু হলে 0 দেখাবে