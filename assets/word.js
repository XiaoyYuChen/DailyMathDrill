'use strict';

/* ==================== 基础工具 ==================== */

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(list) {
    return list[randInt(0, list.length - 1)];
}

function pickStep(min, max, step) {
    const values = [];
    for (let v = min; v <= max; v += step) values.push(v);
    return pick(values);
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/* ==================== 替换法题型（三年级） ==================== */

// 钱币兑换的合法面额对（前一个能被后一个整除）
const MONEY_PAIRS = [
    [10, 5], [20, 5], [20, 10],
    [50, 5], [50, 10],
    [100, 5], [100, 10], [100, 20]
];

const TEMPLATES = {
    swapOneStep: {
        name: '一步等量代换',
        generate() {
            const k = randInt(2, 6);
            const u = randInt(1, 9);
            return {
                text: `1 个西瓜的质量等于 ${k} 个苹果的质量。一个西瓜重 ${k * u} 千克，一个苹果重多少千克？`,
                answer: `${u} 千克`
            };
        }
    },

    swapChain: {
        name: '链式等量代换',
        generate() {
            const k1 = randInt(2, 4);
            const k2 = randInt(2, 4);
            const n = randInt(2, 5);
            return {
                text: `1 个菠萝的质量等于 ${k1} 个苹果的质量，1 个苹果的质量等于 ${k2} 个桃子的质量。${n} 个菠萝的质量等于多少个桃子的质量？`,
                answer: `${n * k1 * k2} 个`
            };
        }
    },

    balanceScale: {
        name: '天平平衡',
        generate() {
            const p = randInt(2, 4);
            const k = randInt(2, 4);
            const n = randInt(2, 5);
            return {
                text: `天平平衡时，左边放 ${p} 个大球，右边放 ${p * k} 个小球。1 个大球的质量等于几个小球的质量？${n} 个大球的质量等于几个小球的质量？`,
                answer: `${k} 个；${n * k} 个`
            };
        }
    },

    moneyExchange: {
        name: '钱币兑换',
        generate() {
            const [a, b] = pick(MONEY_PAIRS);
            const n = randInt(2, 5);
            return {
                text: `小红有 ${n} 张 ${a} 元的人民币，全部换成 ${b} 元的人民币，可以换多少张？`,
                answer: `${n * a / b} 张`
            };
        }
    },

    bigSmallBox: {
        name: '大盒小盒',
        generate() {
            const k = randInt(2, 4);
            const n = randInt(2, 6);
            return {
                text: `1 个大盒装的鸡蛋个数等于 ${k} 个小盒装的鸡蛋个数。${n} 个大盒装的鸡蛋，用小盒装需要多少个？`,
                answer: `${n * k} 个`
            };
        }
    },

    tableChair: {
        name: '桌子椅子',
        generate() {
            const k = randInt(2, 4);
            const m = randInt(1, 4);
            const u = pickStep(10, 40, 5);
            const total = (k + m) * u;
            return {
                text: `1 张桌子的价钱是 1 把椅子的 ${k} 倍。买 1 张桌子和 ${m} 把椅子一共花了 ${total} 元，1 把椅子多少元？1 张桌子多少元？`,
                answer: `1 把椅子 ${u} 元，1 张桌子 ${k * u} 元`
            };
        }
    },

    bigSmallCup: {
        name: '大杯小杯',
        generate() {
            const k = randInt(2, 4);
            const n = randInt(2, 5);
            return {
                text: `1 个大杯的果汁可以倒满 ${k} 个小杯。${n} 个大杯的果汁可以倒满多少个小杯？`,
                answer: `${n * k} 个`
            };
        }
    },

    cakeBox: {
        name: '蛋糕装箱',
        generate() {
            const k = randInt(2, 4);
            const a = randInt(2, 4);
            const b = randInt(3, 6);
            const u = pickStep(5, 20, 5);
            const total = (a * k + b) * u;
            return {
                text: `有 ${total} 个蛋糕，正好装了 ${a} 个大盒子和 ${b} 个小盒子。一个大盒子装的蛋糕正好能装满 ${k} 个小盒子，大盒子能装多少个蛋糕？小盒子能装多少个蛋糕？`,
                answer: `大盒子 ${k * u} 个，小盒子 ${u} 个`
            };
        }
    },

    savingMoney: {
        name: '攒钱买东西',
        generate() {
            const who = pick(['小明', '小红', '小华', '小丽']);
            const item = pick(['书包', '足球', '故事书', '篮球', '文具盒', '滑板车']);
            const perMonth = pickStep(5, 50, 5);
            const months = randInt(2, 8);
            const saved = pickStep(10, 200, 10);

            // 问需要几个月
            if (Math.random() < 0.5) {
                const price = saved + perMonth * months;
                return {
                    text: `${who}想买一个${item}，需要 ${price} 元。${who}已经存了 ${saved} 元，以后每个月存 ${perMonth} 元，需要攒几个月才够？`,
                    answer: `${months} 个月`
                };
            }

            // 问几个月后够不够
            const total = saved + perMonth * months;
            const enough = Math.random() < 0.5;
            const diff = enough ? pickStep(5, Math.min(30, total - 5), 5) : pickStep(5, 30, 5);
            const price = enough ? total - diff : total + diff;
            return {
                text: `${who}想买一个${item}，需要 ${price} 元。${who}已经存了 ${saved} 元，以后每个月存 ${perMonth} 元，${months} 个月后攒的钱够买${item}吗？`,
                answer: enough ? `够，还剩 ${diff} 元` : `不够，还差 ${diff} 元`
            };
        }
    },

    ticketPrice: {
        name: '门票单价',
        generate() {
            const k = randInt(2, 3);
            const a = randInt(1, 2);
            const b = randInt(2, 4);
            const c = pickStep(10, 30, 5);
            const total = (a * k + b) * c;
            return {
                text: `1 张成人票的价钱等于 ${k} 张儿童票的价钱。买 ${a} 张成人票和 ${b} 张儿童票一共花了 ${total} 元，1 张儿童票多少元？`,
                answer: `${c} 元`
            };
        }
    },

    chickenRabbit: {
        name: '鸡兔同笼',
        generate() {
            const r = randInt(2, 6);
            const h = randInt(2, 8);
            return {
                text: `鸡和兔一共有 ${h + r} 只，一共有 ${2 * h + 4 * r} 条腿。鸡和兔各有多少只？`,
                answer: `鸡 ${h} 只，兔 ${r} 只`
            };
        }
    },

    riceFlour: {
        name: '大米面粉',
        generate() {
            const k = randInt(2, 4);
            const u = pickStep(5, 30, 5);
            return {
                text: `1 袋大米的重量等于 ${k} 袋面粉的重量。1 袋大米重 ${k * u} 千克，1 袋面粉重多少千克？`,
                answer: `${u} 千克`
            };
        }
    },

    ropeCut: {
        name: '长绳短绳',
        generate() {
            const k = randInt(2, 5);
            const l = pickStep(10, 40, 5);
            const n = randInt(2, 3);
            return {
                text: `1 根长绳可以剪成 ${k} 根同样长的短绳，每根短绳长 ${l} 厘米。1 根长绳长多少厘米？${n} 根这样的长绳一共长多少厘米？`,
                answer: `${k * l} 厘米；${n * k * l} 厘米`
            };
        }
    },

    bookNotebook: {
        name: '故事书练习本',
        generate() {
            const k = randInt(2, 4);
            const a = randInt(1, 3);
            const b = randInt(2, 5);
            const u = randInt(3, 15);
            const total = (a * k + b) * u;
            return {
                text: `1 本故事书的价钱等于 ${k} 本练习本的价钱。买 ${a} 本故事书和 ${b} 本练习本一共花了 ${total} 元，1 本练习本多少元？`,
                answer: `${u} 元`
            };
        }
    }
};

/* ==================== 出题 ==================== */

function makeQuestion(key, seen) {
    // 同一份卷子内尽量不出重复题面
    for (let attempt = 0; attempt < 30; attempt++) {
        const question = TEMPLATES[key].generate();
        if (!seen.has(question.text)) {
            seen.add(question.text);
            return question;
        }
    }
    return TEMPLATES[key].generate();
}

function buildQuestions(type, count) {
    const seen = new Set();
    const questions = [];

    if (type === 'all') {
        const keys = shuffle(Object.keys(TEMPLATES));
        let index = 0;
        while (questions.length < count) {
            questions.push(makeQuestion(keys[index % keys.length], seen));
            index++;
        }
        return shuffle(questions);
    }

    while (questions.length < count) {
        questions.push(makeQuestion(type, seen));
    }
    return questions;
}

/* ==================== 渲染 ==================== */

function renderTypeList() {
    const list = document.getElementById('typeList');

    const allItem = document.createElement('li');
    allItem.dataset.value = 'all';
    allItem.textContent = '全部混合';
    list.appendChild(allItem);

    Object.keys(TEMPLATES).forEach(key => {
        const item = document.createElement('li');
        item.dataset.value = key;
        item.textContent = TEMPLATES[key].name;
        list.appendChild(item);
    });

    list.querySelector('li').classList.add('active');
}

function renderSheet(type, count) {
    const questions = buildQuestions(type, count);
    const list = document.getElementById('wordQuestions');
    list.innerHTML = '';

    questions.forEach((question, index) => {
        const item = document.createElement('li');
        item.className = 'wp-item';

        const no = document.createElement('span');
        no.className = 'wp-no';
        no.textContent = `（${index + 1}）`;

        const body = document.createElement('div');
        body.className = 'wp-body';

        const text = document.createElement('div');
        text.className = 'wp-text';
        text.textContent = question.text;

        const lines = document.createElement('div');
        lines.className = 'wp-lines';
        for (let i = 0; i < 3; i++) {
            const line = document.createElement('div');
            line.className = 'wp-line';
            lines.appendChild(line);
        }

        body.appendChild(text);
        body.appendChild(lines);

        item.appendChild(no);
        item.appendChild(body);
        list.appendChild(item);
    });

    // 答案集中放在卷面最下方
    const answerList = document.getElementById('answerList');
    answerList.innerHTML = '';
    questions.forEach((question, index) => {
        const item = document.createElement('li');
        item.textContent = `（${index + 1}）${question.answer}`;
        answerList.appendChild(item);
    });
}

function getCount() {
    const input = document.getElementById('countInput');
    let count = parseInt(input.value, 10);
    if (!Number.isFinite(count)) count = 5;
    count = Math.min(30, Math.max(1, count));
    input.value = count;
    return count;
}

/* ==================== 初始化 ==================== */

document.addEventListener('DOMContentLoaded', function () {
    renderTypeList();

    let currentType = 'all';

    const listItems = document.querySelectorAll('#typeList li');
    listItems.forEach(item => {
        item.addEventListener('click', function () {
            listItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            currentType = this.dataset.value;
            renderSheet(currentType, getCount());
        });
    });

    function regenerate() {
        renderSheet(currentType, getCount());
    }

    document.getElementById('countInput').addEventListener('change', regenerate);
    document.getElementById('showAnswerToggle').addEventListener('change', function () {
        document.body.classList.toggle('show-answers', this.checked);
    });
    document.getElementById('regenBtn').addEventListener('click', regenerate);

    const printSheet = () => window.print();
    document.getElementById('printBtn').addEventListener('click', printSheet);
    document.getElementById('quickPrintBtn').addEventListener('click', printSheet);

    renderSheet(currentType, getCount());
});
