'use strict';

/* ==================== 基础工具 ==================== */

const QUESTION_COUNT = 40;

// 乘法凑整对（两个数相乘为整十 / 整百）
const ROUNDING_PAIRS = [
    [25, 4], [4, 25],
    [20, 5], [5, 20],
    [50, 2], [2, 50]
];

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(list) {
    return list[randInt(0, list.length - 1)];
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/* ==================== 原有题型生成器 ==================== */

function generateFourDigitAddSub() {
    let a, b, operator, result;

    do {
        a = randInt(1000, 9999);
        b = randInt(1000, 9999);
        operator = Math.random() > 0.5 ? '+' : '-';
        result = operator === '+' ? a + b : a - b;
    } while (result < 0);

    return `${a} ${operator} ${b} =`;
}

function generateAdditionChain() {
    let sum = 0;
    const numbers = [];

    for (let i = 0; i < 3; i++) {
        const max = 100 - sum;
        if (max <= 0) break;

        const num = randInt(1, max);
        numbers.push(num);
        sum += num;
    }

    return numbers.join(' + ') + ' =';
}

function generateSubtractionChain() {
    const firstNum = randInt(10, 100);
    const numbers = [firstNum];
    let current = firstNum;

    for (let i = 0; i < 2; i++) {
        if (current <= 0) break;

        let num;
        do {
            num = randInt(1, current);
        } while (i === 0 && num === firstNum);

        numbers.push(num);
        current -= num;
    }

    return numbers.join(' - ') + ' =';
}

function generateSubtract9() {
    if (Math.random() > 0.5) {
        const a = randInt(9, 100);
        return `${a} - 9 =`;
    }

    const a = randInt(19, 99);
    const b = randInt(1, a - 9);
    return `${a} - 9 - ${b} =`;
}

function generateRoundAddition() {
    // 凑整加法：其中一个数与第三个数凑成整十
    const roundNumber = randInt(1, 5) * 10;
    const a = roundNumber - randInt(1, 9);
    const b = randInt(1, 50);
    const c = roundNumber - a;

    return Math.random() > 0.5
        ? `${a} + ${b} + ${c} =`
        : `${b} + ${a} + ${c} =`;
}

function generateRoundSubtraction() {
    let a, roundNumber, b, c, result;

    do {
        a = randInt(10, 90);
        roundNumber = Math.round(a / 10) * 10;
        b = Math.abs(a - roundNumber);
        c = randInt(1, roundNumber - 1);
        result = roundNumber - c;
    } while (result <= 0);

    return `${a} - ${b} - ${c} =`;
}

function generateMultiplicationChain() {
    let numbers, product;

    do {
        numbers = [];
        product = 1;
        for (let i = 0; i < 3; i++) {
            const num = randInt(1, 9);
            numbers.push(num);
            product *= num;
        }
    } while (product > 81);

    return numbers.join(' × ') + ' =';
}

function generateDivisionChain() {
    let dividend, divisor1, divisor2;

    do {
        divisor1 = randInt(1, 9);
        divisor2 = randInt(1, 9);
        const quotient = randInt(1, 9);
        dividend = quotient * divisor1 * divisor2;
    } while (dividend > 81);

    return `${dividend} ÷ ${divisor1} ÷ ${divisor2} =`;
}

function generateMixedOperation() {
    let numbers, operators, result;
    let valid = false;

    do {
        result = 0;
        valid = false;

        // 生成 2 个运算符，确保至少有一个乘除
        operators = [];
        const opSymbols = ['+', '-', '×', '÷'];
        let hasMultiDiv = false;

        while (operators.length < 2) {
            const op = pick(opSymbols);
            if (op === '×' || op === '÷') hasMultiDiv = true;
            operators.push(op);
        }
        if (!hasMultiDiv) {
            operators[randInt(0, 1)] = pick(['×', '÷']);
        }

        // 生成 3 个数
        numbers = [];
        for (let i = 0; i < 3; i++) {
            if (i < 2 && (operators[i] === '×' || operators[i] === '÷')) {
                numbers.push(randInt(1, 9));
            } else if (i === 2 && operators[1] === '÷') {
                numbers.push(randInt(1, 9));
            } else {
                numbers.push(randInt(1, 50));
            }
        }

        try {
            // 检查乘法、除法是否可用
            for (let i = 0; i < operators.length; i++) {
                if (operators[i] === '×') {
                    if (numbers[i] > 9 || numbers[i + 1] > 9) {
                        throw new Error('乘法操作数大于9');
                    }
                }
                if (operators[i] === '÷') {
                    if (numbers[i + 1] === 0 || numbers[i] % numbers[i + 1] !== 0) {
                        throw new Error('除法结果不是整数');
                    }
                }
            }

            // 先乘除，后加减
            const tempNumbers = [...numbers];
            const tempOperators = [...operators];
            const intermediateResults = [];

            let i = 0;
            while (i < tempOperators.length) {
                if (tempOperators[i] === '×' || tempOperators[i] === '÷') {
                    const a = tempNumbers[i];
                    const b = tempNumbers[i + 1];
                    const res = tempOperators[i] === '×' ? a * b : a / b;
                    intermediateResults.push(res);
                    tempNumbers.splice(i, 2, res);
                    tempOperators.splice(i, 1);
                } else {
                    i++;
                }
            }

            result = tempNumbers[0];
            for (let j = 0; j < tempOperators.length; j++) {
                result += tempOperators[j] === '+' ? tempNumbers[j + 1] : -tempNumbers[j + 1];
            }

            if (intermediateResults.some(r => r < 0 || !Number.isInteger(r)) ||
                result < 0 || !Number.isInteger(result)) {
                throw new Error('中间结果或最终结果不是非负整数');
            }

            valid = true;
        } catch (e) {
            valid = false;
        }
    } while (!valid);

    return `${numbers[0]} ${operators[0]} ${numbers[1]} ${operators[1]} ${numbers[2]} =`;
}

function generateRemainder() {
    let dividend, divisor;

    do {
        divisor = randInt(2, 9);
        const quotient = randInt(1, 10);
        const remainder = randInt(1, divisor - 1);
        dividend = quotient * divisor + remainder;
    } while (dividend > 99);

    return `${dividend} ÷ ${divisor} =`;
}

function generateRemainderAdvanced() {
    let dividend, divisor;

    do {
        divisor = randInt(2, 9);
        const quotient = randInt(10, 99);
        const remainder = randInt(1, divisor - 1);
        dividend = quotient * divisor + remainder;
    } while (dividend < 100 || dividend > 999);

    return `${dividend} ÷ ${divisor} =`;
}

/* ==================== 运算定律：交换律 ==================== */

function generateCommutativeAdd() {
    // 首尾两数凑整，中间插入一个无关的数，需要先交换位置再相加
    const roundSum = pick([60, 70, 80, 90, 100, 110, 120, 200]);
    const x = randInt(10, roundSum - 10);
    const y = roundSum - x;

    let z;
    do {
        z = randInt(10, 60);
    } while (z % 10 === 0 || (x + z) % 10 === 0 || (y + z) % 10 === 0);

    return `${x} + ${z} + ${y} =`;
}

function generateCommutativeMul() {
    const [a, c] = pick(ROUNDING_PAIRS);

    let b;
    do {
        b = randInt(2, 9);
    } while (b === a || b === c);

    return `${a} × ${b} × ${c} =`;
}

function buildCommutative() {
    const items = [];

    // 15 题加法简算 + 15 题乘法简算
    for (let i = 0; i < 15; i++) {
        items.push({ text: generateCommutativeAdd(), answer: null });
    }
    for (let i = 0; i < 15; i++) {
        items.push({ text: generateCommutativeMul(), answer: null });
    }

    // 5 题加法改写 + 5 题乘法改写
    for (let i = 0; i < 5; i++) {
        const x = randInt(12, 88);
        const y = randInt(12, 88);
        items.push({ text: `${x} + ${y} = ${y} + ____`, answer: String(x) });
    }
    for (let i = 0; i < 5; i++) {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        items.push({ text: `${a} × ${b} = ____ × ${a}`, answer: String(b) });
    }

    return shuffle(items);
}

/* ==================== 运算定律：结合律 ==================== */

function generateAssociativeAdd() {
    // 后两数结合凑整
    const roundSum = pick([90, 100, 110, 120, 130, 140]);
    const lower = Math.max(12, roundSum - 88);
    const upper = Math.min(88, roundSum - 12);
    const b = randInt(lower, upper);
    const c = roundSum - b;
    const a = randInt(10, 60);

    return `${a} + ${b} + ${c} =`;
}

function generateAssociativeMul() {
    const [b, c] = pick(ROUNDING_PAIRS);

    let a;
    do {
        a = randInt(2, 9);
    } while (a === b || a === c);

    return `${a} × ${b} × ${c} =`;
}

function buildAssociative() {
    const items = [];

    for (let i = 0; i < 15; i++) {
        items.push({ text: generateAssociativeAdd(), answer: null });
    }
    for (let i = 0; i < 15; i++) {
        items.push({ text: generateAssociativeMul(), answer: null });
    }

    // 5 题加法改写 + 5 题乘法改写
    for (let i = 0; i < 5; i++) {
        const a = randInt(3, 20);
        const b = randInt(3, 20);
        const c = randInt(3, 20);
        items.push({
            text: `(${a} + ${b}) + ${c} = ${a} + ( ${b} + ____ )`,
            answer: String(c)
        });
    }
    for (let i = 0; i < 5; i++) {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        const c = randInt(2, 9);
        items.push({
            text: `(${a} × ${b}) × ${c} = ${a} × ( ${b} × ____ )`,
            answer: String(c)
        });
    }

    return shuffle(items);
}

/* ==================== 运算定律：分配律 ==================== */

function generateDistributiveSplit() {
    // a × (b + c)，b 为整十
    const a = pick([2, 3, 4, 5, 6, 7, 8, 9, 25]);
    const b = a === 25 ? randInt(1, 4) * 10 : randInt(1, 9) * 10;
    const c = randInt(1, 9);

    return `${a} × (${b} + ${c}) =`;
}

function generateDistributiveRound() {
    const a = randInt(2, 9);
    return Math.random() > 0.5 ? `${a} × 99 + ${a} =` : `${a} × 101 - ${a} =`;
}

function generateDistributiveBreak() {
    const a = randInt(2, 9);
    return Math.random() > 0.5 ? `${a} × 99 =` : `${a} × 101 =`;
}

function generateDistributiveExtract() {
    const k = randInt(2, 9);
    const a = randInt(10, 90);
    const b = 100 - a;

    return `${a} × ${k} + ${b} × ${k} =`;
}

function buildDistributive() {
    const items = [];

    for (let i = 0; i < 8; i++) {
        items.push({ text: generateDistributiveSplit(), answer: null });
    }
    for (let i = 0; i < 8; i++) {
        items.push({ text: generateDistributiveRound(), answer: null });
    }
    for (let i = 0; i < 7; i++) {
        items.push({ text: generateDistributiveBreak(), answer: null });
    }
    for (let i = 0; i < 7; i++) {
        items.push({ text: generateDistributiveExtract(), answer: null });
    }

    for (let i = 0; i < 5; i++) {
        const a = randInt(2, 20);
        const b = randInt(2, 20);
        const k = randInt(2, 9);
        items.push({
            text: `(${a} + ${b}) × ${k} = ${a} × ${k} + ____ × ${k}`,
            answer: String(b)
        });
    }
    for (let i = 0; i < 5; i++) {
        const a = randInt(2, 20);
        const b = randInt(2, 20);
        const k = randInt(2, 9);
        items.push({
            text: `${a} × ${k} + ${b} × ${k} = (____ + ${b}) × ${k}`,
            answer: String(a)
        });
    }

    return shuffle(items);
}

/* ==================== 组卷 ==================== */

const GENERATORS = {
    fourDigitAddSub: generateFourDigitAddSub,
    roundAddition: generateRoundAddition,
    roundSubtraction: generateRoundSubtraction,
    addition: generateAdditionChain,
    subtraction: generateSubtractionChain,
    subtract9: generateSubtract9,
    multiplication: generateMultiplicationChain,
    division: generateDivisionChain,
    mixedOperation: generateMixedOperation,
    remainder: generateRemainder,
    remainderAdvanced: generateRemainderAdvanced
};

function buildQuestions(type) {
    if (type === 'commutative') return buildCommutative();
    if (type === 'associative') return buildAssociative();
    if (type === 'distributive') return buildDistributive();

    const generator = GENERATORS[type];
    if (!generator) return [];

    const items = [];
    for (let i = 0; i < QUESTION_COUNT; i++) {
        items.push({ text: generator(), answer: null });
    }
    return items;
}

function computeAnswer(text) {
    if (text.includes('____')) return '';

    const expr = text.replace(/\s*=\s*$/, '').trim();

    // 纯除法算式按「商……余数」显示
    if (/^\d+\s*÷\s*\d+$/.test(expr)) {
        const [dividend, divisor] = expr.split('÷').map(item => Number(item.trim()));
        return `${Math.floor(dividend / divisor)}……${dividend % divisor}`;
    }

    const safeExpr = expr.replace(/×/g, '*').replace(/÷/g, '/');
    const result = Function(`"use strict"; return (${safeExpr});`)();

    if (!Number.isFinite(result)) return '计算错误';
    if (Number.isInteger(result)) return String(result);

    return result.toFixed(2).replace(/\.00$/, '');
}

/* ==================== 渲染 ==================== */

function renderSheet(questions) {
    const container = document.getElementById('questions');
    container.innerHTML = '';

    const sheet = document.createElement('div');
    sheet.className = 'sheet-layout';

    const questionsPanel = document.createElement('div');
    questionsPanel.className = 'questions-panel';

    const answersPanel = document.createElement('div');
    answersPanel.className = 'answers-panel';
    answersPanel.id = 'answers';

    // 左列 1-20，右列 21-40
    const leftColumn = questions.slice(0, 20);
    const rightColumn = questions.slice(20, 40);
    const ordered = [];

    for (let i = 0; i < 20; i++) {
        if (leftColumn[i]) ordered.push({ no: i + 1, question: leftColumn[i] });
        if (rightColumn[i]) ordered.push({ no: i + 21, question: rightColumn[i] });
    }

    const answers = [];

    ordered.forEach(({ no, question }) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question';
        questionDiv.textContent = `（${no}）${question.text}`;
        questionsPanel.appendChild(questionDiv);

        let value;
        try {
            value = question.answer !== null ? question.answer : computeAnswer(question.text);
        } catch (e) {
            value = '计算错误';
        }
        answers.push({ no, value });
    });

    answers.sort((a, b) => a.no - b.no);
    answers.forEach(({ no, value }) => {
        const answerDiv = document.createElement('div');
        answerDiv.className = 'answer-item';

        const noSpan = document.createElement('span');
        noSpan.className = 'answer-no';
        noSpan.textContent = `（${no}）`;

        const valueSpan = document.createElement('span');
        valueSpan.className = 'answer-value';
        valueSpan.textContent = value;

        answerDiv.appendChild(noSpan);
        answerDiv.appendChild(valueSpan);
        answersPanel.appendChild(answerDiv);
    });

    sheet.appendChild(questionsPanel);
    sheet.appendChild(answersPanel);
    container.appendChild(sheet);
}

function generateQuestions() {
    const activeItem = document.querySelector('#questionTypeList li.active');
    if (!activeItem) return;

    renderSheet(buildQuestions(activeItem.dataset.value));
}

/* ==================== 初始化 ==================== */

document.addEventListener('DOMContentLoaded', function () {
    const listItems = document.querySelectorAll('#questionTypeList li');

    listItems.forEach(item => {
        item.addEventListener('click', function () {
            listItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            generateQuestions();
        });
    });

    document.getElementById('regenBtn').addEventListener('click', generateQuestions);
    document.getElementById('printBtn').addEventListener('click', () => window.print());
    document.getElementById('answerToggle').addEventListener('change', function () {
        document.body.classList.toggle('hide-answers', !this.checked);
    });

    generateQuestions();
});
