import React, { useState } from 'react';

// Main Calculator Component
const App = () => {
    // State to hold the current input/result displayed on the screen
    const [display, setDisplay] = useState('0');
    // State to store the full expression being built (e.g., "12 + 5 * ")
    const [formula, setFormula] = useState('');
    // State to track if the last action was an equals operation (to reset the display on the next number press)
    const [evaluated, setEvaluated] = useState(false);

    // Helper function to safely evaluate the formula string without using eval()
    const safeCalculate = (exp) => {
        try {
            // 1. Replace the display operator '×' with JavaScript's '*'
            let expression = exp.replace(/×/g, '*');
            
            // 2. Add an explicit check for division by zero
            if (expression.includes('/ 0')) {
                return 'Error: Div by 0';
            }

            // Simple parser/tokenizer to handle standard arithmetic operations sequentially
            
            // Regex to split numbers and operators, keeping operators in the array
            const tokens = expression.match(/(\d+\.?\d*|[\+\-\*\/])/g);

            if (!tokens || tokens.length === 0) return 0;
            
            // Convert numbers and calculate based on operator precedence (Multiplication/Division first)
            let result = parseFloat(tokens[0]);
            let newTokens = [result];

            // First Pass: Handle multiplication and division
            for (let i = 1; i < tokens.length; i += 2) {
                const op = tokens[i];
                const nextNum = parseFloat(tokens[i + 1]);

                if (op === '*' || op === '/') {
                    const lastResult = newTokens.pop();
                    if (op === '*') {
                        newTokens.push(lastResult * nextNum);
                    } else if (op === '/') {
                        newTokens.push(lastResult / nextNum);
                    }
                } else {
                    newTokens.push(op);
                    newTokens.push(nextNum);
                }
            }

            // Second Pass: Handle addition and subtraction
            result = newTokens[0];
            for (let i = 1; i < newTokens.length; i += 2) {
                const op = newTokens[i];
                const nextNum = newTokens[i + 1];

                if (op === '+') {
                    result += nextNum;
                } else if (op === '-') {
                    result -= nextNum;
                }
            }
            
            // Round to handle floating point errors
            if (result % 1 !== 0) {
                return parseFloat(result.toFixed(4));
            }

            return result;
        } catch (e) {
            console.error('Calculation Error:', e);
            return 'Error';
        }
    };


    // Array defining the calculator buttons
    const buttons = [
        { label: 'C', className: 'btn btn-clear col-span-2', value: 'clear' },
        { label: '/', className: 'btn btn-operator', value: '/' },
        { label: '×', className: 'btn btn-operator', value: '*' },

        { label: '7', className: 'btn btn-number', value: '7' },
        { label: '8', className: 'btn btn-number', value: '8' },
        { label: '9', className: 'btn btn-number', value: '9' },
        { label: '-', className: 'btn btn-operator', value: '-' },

        { label: '4', className: 'btn btn-number', value: '4' },
        { label: '5', className: 'btn btn-number', value: '5' },
        { label: '6', className: 'btn btn-number', value: '6' },
        { label: '+', className: 'btn btn-operator', value: '+' },

        { label: '1', className: 'btn btn-number', value: '1' },
        { label: '2', className: 'btn btn-number', value: '2' }, 
        { label: '3', className: 'btn btn-number', value: '3' },
        { label: '=', className: 'btn btn-equals row-span-2', value: '=' }, // Spans two rows

        { label: '0', className: 'btn btn-number col-span-2', value: '0' },
        { label: '.', className: 'btn btn-number', value: '.' },
    ];

    // Function to handle all button clicks
    const handleButtonClick = (value) => {
        // Clear operation
        if (value === 'clear') {
            setDisplay('0');
            setFormula('');
            setEvaluated(false);
            return;
        }

        // Numbers (0-9)
        if (!isNaN(parseInt(value))) {
            let newDisplay = display;
            let newFormula = formula;

            // If a result was just calculated, start a new calculation
            if (evaluated) {
                newDisplay = value;
                newFormula = value;
                setEvaluated(false);
            } else {
                // If display is '0' or an operator was just entered, replace it
                if (display === '0' || ['+', '-', '*', '/'].includes(display) || display === 'Error') {
                    newDisplay = value;
                    if (display === 'Error') {
                        newFormula = value;
                    } else {
                        // Append the number to the formula normally
                        newFormula += value;
                    }
                } else {
                    newDisplay += value;
                    newFormula += value;
                }
            }

            setDisplay(newDisplay);
            setFormula(newFormula);
            return;
        }

        // Decimal point
        if (value === '.') {
            if (evaluated || display === 'Error') {
                setDisplay('0.');
                setFormula('0.');
                setEvaluated(false);
            } else if (!display.includes('.')) {
                setDisplay(display + '.');
                setFormula(formula + '.');
            }
            return;
        }

        // Operators (+, -, *, /)
        if (['+', '-', '*', '/'].includes(value)) {
            // Reset state if coming from an error
            if (display === 'Error') {
                setFormula('0' + value);
                setDisplay(value);
                setEvaluated(false);
                return;
            }
            
            // Replace the last operator if one was just entered
            const lastChar = formula.slice(-1);
            if (['+', '-', '*', '/'].includes(lastChar)) {
                setFormula(formula.slice(0, -1) + value);
            } else {
                setFormula(formula + value);
            }

            // Always display the operator for feedback
            setDisplay(value);
            setEvaluated(false);
            return;
        }

        // Equals operation
        if (value === '=') {
            if (formula === '' || evaluated || display === 'Error') return;

            // Evaluate the expression using the safe function
            let result = safeCalculate(formula);

            if (typeof result === 'string' && result.startsWith('Error')) {
                // Handle calculation error
                setDisplay(result);
                setFormula('');
                setEvaluated(true);
            } else {
                // Display successful result
                setDisplay(String(result));
                setFormula(formula + '=' + result);
                setEvaluated(true);
            }
            return;
        }
    };

    return (
        <>
            <style>
                {`
                /* Basic Reset and Body Styles */
                * {
                    box-sizing: border-box;
                }
                html, body, #root {
                    height: 100%;
                    margin: 0;
                }
                .calculator-body {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    background-color: #f3f4f6; /* Light Gray Background */
                    padding: 1rem;
                }
                /* Main Calculator Container */
                .calculator {
                    width: 100%;
                    max-width: 350px;
                    background-color: #ffffff;
                    border-radius: 1.5rem; 
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                    padding: 1.5rem;
                }
                .calculator-title {
                    font-size: 1.875rem; /* 3xl */
                    font-weight: 800; /* extabold */
                    text-align: center;
                    color: #1f2937; /* Gray 800 */
                    margin-bottom: 1.5rem;
                }
                /* Display Area */
                .display-area {
                    background-color: #1f2937; /* Dark Gray Display */
                    padding: 1rem;
                    border-radius: 0.75rem; 
                    margin-bottom: 1rem;
                    box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.2); 
                }
                .formula-text {
                    height: 1.5rem;
                    text-align: right;
                    color: #9ca3af; /* Light Gray Formula text */
                    font-size: 0.875rem; 
                    overflow: hidden;
                }
                .display-text {
                    height: 3rem;
                    text-align: right;
                    color: #ffffff; 
                    font-size: 2.25rem; /* 4xl */
                    font-weight: 300; 
                    overflow: hidden;
                    white-space: nowrap;
                }
                /* Buttons Grid */
                .buttons-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 0.75rem; 
                }
                .btn {
                    color: white; 
                    font-weight: 600; 
                    padding: 1rem 0; 
                    border-radius: 0.75rem; 
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); 
                    transition: transform 0.15s ease-in-out;
                    border: none;
                    cursor: pointer;
                }
                .btn:active {
                    transform: scale(0.95);
                }
                /* Button Sizing */
                .col-span-2 {
                    grid-column: span 2 / span 2;
                    text-align: left;
                    padding-left: 2rem; 
                }
                .row-span-2 {
                    grid-row: span 2 / span 2;
                    height: 100%;
                }
                
                /* Specific Button Styles */
                .btn-number {
                    background-color: #e5e7eb; /* Gray 200 */
                    color: #1f2937; /* Dark text for numbers */
                }
                .btn-number:hover {
                    background-color: #d1d5db; /* Gray 300 */
                }
                .btn-operator {
                    background-color: #3b82f6; /* Blue 500 */
                }
                .btn-operator:hover {
                    background-color: #2563eb; /* Blue 600 */
                }
                .btn-clear {
                    background-color: #ef4444; /* Red 500 */
                }
                .btn-clear:hover {
                    background-color: #dc2626; /* Red 600 */
                }
                .btn-equals {
                    background-color: #10b981; /* Green 500 */
                }
                .btn-equals:hover {
                    background-color: #059669; /* Green 600 */
                }
                `}
            </style>

            <div className="calculator-body">
                <div className="calculator">
                    <h1 className="calculator-title">
                        React Calculator
                    </h1>
                    
                    {/* Display Area */}
                    <div className="display-area">
                        {/* Formula History (Smaller text) */}
                        <div className="formula-text">
                            {formula}
                        </div>
                        {/* Current Display/Result (Larger text) */}
                        <div className="display-text">
                            {display}
                        </div>
                    </div>

                    {/* Buttons Grid */}
                    <div className="buttons-grid">
                        {buttons.map((button, index) => (
                            <button
                                key={index}
                                onClick={() => handleButtonClick(button.value)}
                                className={button.className}
                                style={button.label === '=' ? { height: '100%' } : {}}
                            >
                                {button.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default App;
