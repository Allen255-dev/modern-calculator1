/**
 * NeoCalc Pro - Enhanced Modern Calculator Web App
 * Main JavaScript File with Scientific, Memory & History Features
 */

// Enhanced calculator state object
const calculator = {
    displayValue: '0',
    firstOperand: null,
    waitingForSecondOperand: false,
    operator: null,
    previousOperand: '',
    memory: 0,
    history: [],
    isScientificMode: false,
    currentTheme: 'dark',
    soundEnabled: true,
    historyExpanded: true,
    maxHistoryItems: 20
};

// DOM Elements
const currentOperandElement = document.getElementById('current-operand');
const previousOperandElement = document.getElementById('previous-operand');
const themeToggleButton = document.getElementById('theme-toggle');
const themeOptions = document.getElementById('theme-options');
const buttons = document.querySelectorAll('.btn');
const modeButtons = document.querySelectorAll('.mode-btn');
const basicButtons = document.getElementById('basic-buttons');
const scientificButtons = document.getElementById('scientific-buttons');
const memoryIndicator = document.getElementById('memory-indicator');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const toggleHistoryButton = document.getElementById('toggle-history');
const clearHistoryButton = document.getElementById('clear-history');
const notificationToast = document.getElementById('notification-toast');
const soundToggleButton = document.getElementById('sound-toggle');
const helpButton = document.getElementById('help-btn');
const helpModal = document.getElementById('help-modal');
const closeHelpButton = document.getElementById('close-help');

/**
 * Initialize the calculator application
 */
function initCalculator() {
    // Add event listeners to all calculator buttons
    buttons.forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });
    
    // Add keyboard support
    document.addEventListener('keydown', handleKeyboardInput);
    
    // Theme functionality
    themeToggleButton.addEventListener('click', toggleThemeOptions);
    document.querySelectorAll('.theme-option').forEach(option => {
        option.addEventListener('click', (e) => {
            const theme = e.currentTarget.dataset.theme;
            setTheme(theme);
        });
    });
    
    // Mode switching
    modeButtons.forEach(button => {
        button.addEventListener('click', switchMode);
    });
    
    // History functionality
    toggleHistoryButton.addEventListener('click', toggleHistoryPanel);
    clearHistoryButton.addEventListener('click', clearHistory);
    
    // Sound toggle
    soundToggleButton.addEventListener('click', toggleSound);
    
    // Help modal
    helpButton.addEventListener('click', showHelpModal);
    closeHelpButton.addEventListener('click', hideHelpModal);
    helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) hideHelpModal();
    });
    
    // Close theme options when clicking outside
    document.addEventListener('click', (e) => {
        if (!themeToggleButton.contains(e.target) && !themeOptions.contains(e.target)) {
            themeOptions.classList.remove('show');
        }
    });
    
    // Load saved state
    loadCalculatorState();
    
    // Update display
    updateDisplay();
    updateMemoryDisplay();
    renderHistory();
    
    // Initial notification
    showNotification('Calculator ready! Press H for history, T for themes.');
}

/**
 * Handle button click events
 */
function handleButtonClick(event) {
    const { target } = event;
    const action = target.dataset.action;
    const number = target.dataset.number;
    
    // Play button click sound
    if (calculator.soundEnabled) {
        playClickSound(action || 'number');
    }
    
    // Handle number buttons
    if (number !== undefined) {
        inputDigit(number);
    }
    
    // Handle action buttons
    if (action !== undefined) {
        handleAction(action);
    }
    
    // Update display
    updateDisplay();
}

/**
 * Handle keyboard input
 */
function handleKeyboardInput(event) {
    const { key, ctrlKey } = event;
    
    // Prevent default behavior for calculator keys
    if (/[\d+\-*/.=]|Enter|Backspace|Escape|%|h|H|t|T/.test(key)) {
        event.preventDefault();
    }
    
    // Handle number keys
    if (/\d/.test(key)) {
        inputDigit(key);
    }
    
    // Handle decimal point
    if (key === '.') {
        inputDecimal();
    }
    
    // Handle operators
    if (['+', '-', '*', '/'].includes(key)) {
        const operatorMap = {
            '+': 'add',
            '-': 'subtract',
            '*': 'multiply',
            '/': 'divide'
        };
        handleOperator(operatorMap[key]);
    }
    
    // Handle equals/enter
    if (key === '=' || key === 'Enter') {
        handleEquals();
    }
    
    // Handle clear
    if (key === 'Escape' || key === 'Delete') {
        clearCalculator();
    }
    
    // Handle backspace
    if (key === 'Backspace') {
        deleteLastDigit();
    }
    
    // Handle percentage
    if (key === '%') {
        handlePercentage();
    }
    
    // Handle parentheses (for future expression support)
    if (key === '(' || key === ')') {
        // Could be implemented for expression mode
    }
    
    // Handle theme toggle
    if (key.toLowerCase() === 't') {
        toggleThemeOptions();
    }
    
    // Handle history toggle
    if (key.toLowerCase() === 'h') {
        toggleHistoryPanel();
    }
    
    // Handle memory shortcuts (Ctrl + M keys)
    if (ctrlKey) {
        switch(key.toLowerCase()) {
            case 'm':
                memoryClear();
                showNotification('Memory cleared');
                break;
            case 'r':
                memoryRecall();
                break;
            case 'a':
                memoryAdd();
                break;
            case 's':
                memorySubtract();
                break;
        }
    }
    
    // Update display after keyboard input
    updateDisplay();
}

/**
 * Input a digit
 */
function inputDigit(digit) {
    const { displayValue, waitingForSecondOperand } = calculator;
    
    if (waitingForSecondOperand) {
        calculator.displayValue = digit;
        calculator.waitingForSecondOperand = false;
    } else {
        calculator.displayValue = displayValue === '0' ? digit : displayValue + digit;
    }
}

/**
 * Input a decimal point
 */
function inputDecimal() {
    if (calculator.waitingForSecondOperand) {
        calculator.displayValue = '0.';
        calculator.waitingForSecondOperand = false;
        return;
    }
    
    if (!calculator.displayValue.includes('.')) {
        calculator.displayValue += '.';
    }
}

/**
 * Handle operator actions
 */
function handleOperator(nextOperator) {
    const { firstOperand, displayValue, operator } = calculator;
    const inputValue = parseFloat(displayValue);
    
    if (operator && calculator.waitingForSecondOperand) {
        calculator.operator = nextOperator;
        calculator.previousOperand = `${firstOperand} ${getOperatorSymbol(nextOperator)}`;
        return;
    }
    
    if (firstOperand === null) {
        calculator.firstOperand = inputValue;
    } else if (operator) {
        const result = performCalculation();
        calculator.displayValue = `${parseFloat(result.toFixed(10))}`;
        calculator.firstOperand = result;
    }
    
    calculator.waitingForSecondOperand = true;
    calculator.operator = nextOperator;
    calculator.previousOperand = `${calculator.displayValue} ${getOperatorSymbol(nextOperator)}`;
}

/**
 * Perform calculation based on current state
 */
function performCalculation() {
    const { firstOperand, displayValue, operator } = calculator;
    const inputValue = parseFloat(displayValue);
    
    if (isNaN(firstOperand) || isNaN(inputValue)) {
        return 0;
    }
    
    switch (operator) {
        case 'add':
            return firstOperand + inputValue;
        case 'subtract':
            return firstOperand - inputValue;
        case 'multiply':
            return firstOperand * inputValue;
        case 'divide':
            if (inputValue === 0) {
                showNotification('Cannot divide by zero!', true);
                clearCalculator();
                return 0;
            }
            return firstOperand / inputValue;
        default:
            return inputValue;
    }
}

/**
 * Handle action buttons
 */
function handleAction(action) {
    switch (action) {
        case 'clear':
            clearCalculator();
            break;
        case 'delete':
            deleteLastDigit();
            break;
        case 'percentage':
            handlePercentage();
            break;
        case 'decimal':
            inputDecimal();
            break;
        case 'add':
        case 'subtract':
        case 'multiply':
        case 'divide':
            handleOperator(action);
            break;
        case 'equals':
            handleEquals();
            break;
        // Memory actions
        case 'memoryClear':
            memoryClear();
            break;
        case 'memoryRecall':
            memoryRecall();
            break;
        case 'memoryAdd':
            memoryAdd();
            break;
        case 'memorySubtract':
            memorySubtract();
            break;
        // Scientific functions
        case 'sin':
            handleScientificFunction('sin');
            break;
        case 'cos':
            handleScientificFunction('cos');
            break;
        case 'tan':
            handleScientificFunction('tan');
            break;
        case 'log':
            handleScientificFunction('log');
            break;
        case 'ln':
            handleScientificFunction('ln');
            break;
        case 'square':
            handleScientificFunction('square');
            break;
        case 'cube':
            handleScientificFunction('cube');
            break;
        case 'power':
            handleScientificFunction('power');
            break;
        case 'sqrt':
            handleScientificFunction('sqrt');
            break;
        case 'cbrt':
            handleScientificFunction('cbrt');
            break;
        case 'pi':
            handleScientificConstant('pi');
            break;
        case 'euler':
            handleScientificConstant('euler');
            break;
        case 'factorial':
            handleScientificFunction('factorial');
            break;
        case 'inverse':
            handleScientificFunction('inverse');
            break;
    }
}

/**
 * Handle equals action
 */
function handleEquals() {
    const { firstOperand, displayValue, operator } = calculator;
    
    if (firstOperand === null || operator === null) {
        return;
    }
    
    const result = performCalculation();
    const formattedResult = parseFloat(result.toFixed(10));
    
    // Add to history
    addToHistory(`${firstOperand} ${getOperatorSymbol(operator)} ${displayValue}`, formattedResult);
    
    calculator.displayValue = formattedResult.toString();
    calculator.previousOperand = `${firstOperand} ${getOperatorSymbol(operator)} ${displayValue} =`;
    calculator.firstOperand = null;
    calculator.operator = null;
    calculator.waitingForSecondOperand = true;
}

/**
 * Handle percentage action
 */
function handlePercentage() {
    const currentValue = parseFloat(calculator.displayValue);
    
    if (currentValue === 0) return;
    
    calculator.displayValue = (currentValue / 100).toString();
}

/**
 * Handle scientific functions
 */
function handleScientificFunction(func) {
    const currentValue = parseFloat(calculator.displayValue);
    let result;
    
    try {
        switch(func) {
            case 'sin':
                result = Math.sin(currentValue * (Math.PI / 180)); // Convert to radians
                break;
            case 'cos':
                result = Math.cos(currentValue * (Math.PI / 180));
                break;
            case 'tan':
                result = Math.tan(currentValue * (Math.PI / 180));
                break;
            case 'log':
                if (currentValue <= 0) throw new Error('Invalid input');
                result = Math.log10(currentValue);
                break;
            case 'ln':
                if (currentValue <= 0) throw new Error('Invalid input');
                result = Math.log(currentValue);
                break;
            case 'square':
                result = Math.pow(currentValue, 2);
                break;
            case 'cube':
                result = Math.pow(currentValue, 3);
                break;
            case 'power':
                // For power, we need to get exponent from user
                // For now, square it
                result = Math.pow(currentValue, 2);
                showNotification('Use x² for square, xʸ coming soon!');
                break;
            case 'sqrt':
                if (currentValue < 0) throw new Error('Invalid input');
                result = Math.sqrt(currentValue);
                break;
            case 'cbrt':
                result = Math.cbrt(currentValue);
                break;
            case 'factorial':
                if (currentValue < 0 || !Number.isInteger(currentValue)) throw new Error('Invalid input');
                result = factorial(currentValue);
                break;
            case 'inverse':
                if (currentValue === 0) throw new Error('Cannot divide by zero');
                result = 1 / currentValue;
                break;
        }
        
        // Add to history
        addToHistory(`${getScientificSymbol(func)}(${currentValue})`, result);
        
        calculator.displayValue = parseFloat(result.toFixed(10)).toString();
        calculator.previousOperand = `${getScientificSymbol(func)}(${currentValue}) =`;
        
    } catch (error) {
        showNotification(error.message, true);
    }
}

/**
 * Handle scientific constants
 */
function handleScientificConstant(constant) {
    switch(constant) {
        case 'pi':
            calculator.displayValue = Math.PI.toString();
            break;
        case 'euler':
            calculator.displayValue = Math.E.toString();
            break;
    }
    calculator.previousOperand = constant === 'pi' ? 'π' : 'e';
}

/**
 * Factorial function
 */
function factorial(n) {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

/**
 * Clear the calculator state
 */
function clearCalculator() {
    calculator.displayValue = '0';
    calculator.firstOperand = null;
    calculator.waitingForSecondOperand = false;
    calculator.operator = null;
    calculator.previousOperand = '';
}

/**
 * Delete the last digit
 */
function deleteLastDigit() {
    if (calculator.displayValue.length > 1) {
        calculator.displayValue = calculator.displayValue.slice(0, -1);
    } else {
        calculator.displayValue = '0';
    }
}

/**
 * Update the calculator display
 */
function updateDisplay() {
    currentOperandElement.textContent = calculator.displayValue;
    previousOperandElement.textContent = calculator.previousOperand;
    
    // Add animation to current operand
    currentOperandElement.style.transform = 'scale(1.05)';
    setTimeout(() => {
        currentOperandElement.style.transform = 'scale(1)';
    }, 100);
    
    // Save state
    saveCalculatorState();
}

/**
 * Get the symbol for an operator
 */
function getOperatorSymbol(operator) {
    const operatorMap = {
        'add': '+',
        'subtract': '−',
        'multiply': '×',
        'divide': '÷'
    };
    
    return operatorMap[operator] || operator;
}

/**
 * Get the symbol for a scientific function
 */
function getScientificSymbol(func) {
    const symbolMap = {
        'sin': 'sin',
        'cos': 'cos',
        'tan': 'tan',
        'log': 'log₁₀',
        'ln': 'ln',
        'square': 'x²',
        'cube': 'x³',
        'power': 'xʸ',
        'sqrt': '√',
        'cbrt': '∛',
        'factorial': '!',
        'inverse': '¹⁄ₓ'
    };
    
    return symbolMap[func] || func;
}

/**
 * Memory Functions
 */
function memoryAdd() {
    const currentValue = parseFloat(calculator.displayValue) || 0;
    calculator.memory += currentValue;
    updateMemoryDisplay();
    showNotification(`Added ${currentValue} to memory (M = ${calculator.memory})`);
}

function memorySubtract() {
    const currentValue = parseFloat(calculator.displayValue) || 0;
    calculator.memory -= currentValue;
    updateMemoryDisplay();
    showNotification(`Subtracted ${currentValue} from memory (M = ${calculator.memory})`);
}

function memoryRecall() {
    calculator.displayValue = calculator.memory.toString();
    updateDisplay();
    showNotification(`Recalled ${calculator.memory} from memory`);
}

function memoryClear() {
    calculator.memory = 0;
    updateMemoryDisplay();
    showNotification('Memory cleared');
}

function updateMemoryDisplay() {
    if (calculator.memory !== 0) {
        memoryIndicator.textContent = `M = ${calculator.memory}`;
        memoryIndicator.style.display = 'block';
    } else {
        memoryIndicator.style.display = 'none';
    }
}

/**
 * History Functions
 */
function addToHistory(expression, result) {
    const historyItem = {
        expression,
        result,
        timestamp: new Date().toLocaleTimeString()
    };
    
    calculator.history.unshift(historyItem);
    
    // Limit history size
    if (calculator.history.length > calculator.maxHistoryItems) {
        calculator.history.pop();
    }
    
    renderHistory();
}

function renderHistory() {
    if (calculator.history.length === 0) {
        historyList.innerHTML = `
            <div class="history-empty">
                <i class="fas fa-history"></i>
                <p>No calculations yet</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = calculator.history.map((item, index) => `
        <div class="history-item" data-index="${index}">
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">${item.result}</div>
        </div>
    `).join('');
    
    // Add click event to history items
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            const historyItem = calculator.history[index];
            calculator.displayValue = historyItem.result.toString();
            calculator.previousOperand = historyItem.expression;
            updateDisplay();
            showNotification(`Loaded from history`);
        });
    });
}

function clearHistory() {
    calculator.history = [];
    renderHistory();
    showNotification('History cleared');
}

function toggleHistoryPanel() {
    calculator.historyExpanded = !calculator.historyExpanded;
    if (calculator.historyExpanded) {
        historyPanel.classList.remove('collapsed');
        toggleHistoryButton.innerHTML = '<i class="fas fa-chevron-down"></i>';
    } else {
        historyPanel.classList.add('collapsed');
        toggleHistoryButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
    }
}

/**
 * Theme Functions
 */
function toggleThemeOptions() {
    themeOptions.classList.toggle('show');
}

function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    calculator.currentTheme = theme;
    localStorage.setItem('calculator-theme', theme);
    updateThemeButton(theme);
    themeOptions.classList.remove('show');
    showNotification(`Theme changed to ${theme}`);
}

function updateThemeButton(theme) {
    const icon = themeToggleButton.querySelector('i');
    const text = themeToggleButton.querySelector('span');
    
    const themeNames = {
        'dark': { icon: 'fa-moon', name: 'Dark' },
        'light': { icon: 'fa-sun', name: 'Light' },
        'neon': { icon: 'fa-bolt', name: 'Neon' },
        'material': { icon: 'fa-palette', name: 'Material' }
    };
    
    if (themeNames[theme]) {
        icon.className = `fas ${themeNames[theme].icon}`;
        text.textContent = themeNames[theme].name;
    }
}

/**
 * Mode Switching
 */
function switchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    
    // Update active button
    modeButtons.forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    // Switch mode
    calculator.isScientificMode = mode === 'scientific';
    
    if (calculator.isScientificMode) {
        basicButtons.style.display = 'none';
        scientificButtons.style.display = 'grid';
        showNotification('Scientific mode activated');
    } else {
        basicButtons.style.display = 'grid';
        scientificButtons.style.display = 'none';
        showNotification('Basic mode activated');
    }
}

/**
 * Sound Functions
 */
function toggleSound() {
    calculator.soundEnabled = !calculator.soundEnabled;
    const icon = soundToggleButton.querySelector('i');
    
    if (calculator.soundEnabled) {
        icon.className = 'fas fa-volume-up';
        soundToggleButton.innerHTML = '<i class="fas fa-volume-up"></i> Sound On';
        showNotification('Sound enabled');
    } else {
        icon.className = 'fas fa-volume-mute';
        soundToggleButton.innerHTML = '<i class="fas fa-volume-mute"></i> Sound Off';
        showNotification('Sound disabled');
    }
}

function playClickSound(type) {
    // Create a simple sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different frequencies for different button types
        let frequency = 800;
        if (type === 'operator') frequency = 1000;
        if (type === 'equals') frequency = 1200;
        if (type === 'clear' || type === 'delete') frequency = 600;
        
        oscillator.frequency.value = frequency;
        gainNode.gain.value = 0.1;
        
        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
        }, 50);
    } catch (e) {
        console.log("Audio not supported");
    }
}

/**
 * Notification System
 */
function showNotification(message, isError = false) {
    notificationToast.textContent = message;
    notificationToast.className = 'notification-toast';
    
    if (isError) {
        notificationToast.style.background = 'var(--equals-bg)';
    }
    
    notificationToast.classList.add('show');
    
    setTimeout(() => {
        notificationToast.classList.remove('show');
    }, 3000);
}

/**
 * Help Modal
 */
function showHelpModal() {
    helpModal.classList.add('show');
}

function hideHelpModal() {
    helpModal.classList.remove('show');
}

/**
 * Save/Load State
 */
function saveCalculatorState() {
    const state = {
        memory: calculator.memory,
        history: calculator.history,
        theme: calculator.currentTheme,
        soundEnabled: calculator.soundEnabled,
        isScientificMode: calculator.isScientificMode
    };
    
    localStorage.setItem('calculator-state', JSON.stringify(state));
}

function loadCalculatorState() {
    const savedState = localStorage.getItem('calculator-state');
    const savedTheme = localStorage.getItem('calculator-theme') || 'dark';
    
    if (savedState) {
        const state = JSON.parse(savedState);
        calculator.memory = state.memory || 0;
        calculator.history = state.history || [];
        calculator.soundEnabled = state.soundEnabled !== undefined ? state.soundEnabled : true;
        calculator.isScientificMode = state.isScientificMode || false;
        
        // Update mode button
        if (calculator.isScientificMode) {
            document.querySelector('[data-mode="scientific"]').classList.add('active');
            document.querySelector('[data-mode="basic"]').classList.remove('active');
            basicButtons.style.display = 'none';
            scientificButtons.style.display = 'grid';
        }
    }
    
    // Set theme
    setTheme(savedTheme);
}

// Initialize the calculator when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initCalculator);