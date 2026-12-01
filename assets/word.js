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

const BASE_TEMPLATES = {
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

/* ==================== 智慧加油站（拓展题） ==================== */

const EXT_TEMPLATES = {
    sumDiffMultiple: {
        name: '和差倍问题',
        generate() {
            const who1 = pick(['哥哥', '姐姐', '小明', '小红']);
            const who2 = pick(['弟弟', '妹妹', '小华', '小丽']);
            const item = pick(['邮票', '卡片', '贴纸', '弹珠']);
            const k = randInt(2, 5);
            const u = randInt(3, 20);
            const big = k * u;

            if (Math.random() < 0.5) {
                const total = big + u;
                return {
                    text: `${who1}和${who2}一共有 ${total} 张${item}，${who1}的${item}张数是${who2}的 ${k} 倍。两人各有多少张${item}？`,
                    answer: `${who1} ${big} 张，${who2} ${u} 张`
                };
            }

            const diff = big - u;
            return {
                text: `${who1}比${who2}多 ${diff} 张${item}，${who1}的${item}张数是${who2}的 ${k} 倍。两人各有多少张${item}？`,
                answer: `${who1} ${big} 张，${who2} ${u} 张`
            };
        }
    },

    interval: {
        name: '间隔问题',
        generate() {
            const mode = randInt(1, 3);

            if (mode === 1) {
                const sections = randInt(3, 8);
                const minutes = randInt(2, 10);
                return {
                    text: `把一根木头锯成 ${sections} 段，每锯一次需要 ${minutes} 分钟，一共需要多少分钟？`,
                    answer: `${(sections - 1) * minutes} 分钟`
                };
            }

            if (mode === 2) {
                const floor = randInt(3, 9);
                const steps = randInt(12, 24);
                return {
                    text: `小明从 1 楼走到 ${floor} 楼，每上一层楼要走 ${steps} 级台阶，一共要走多少级台阶？`,
                    answer: `${(floor - 1) * steps} 级`
                };
            }

            const length = pickStep(20, 100, 5);
            const gap = pick([2, 4, 5].filter(value => length % value === 0));
            return {
                text: `在一条长 ${length} 米的小路一旁栽树，每隔 ${gap} 米栽一棵（两端都栽），一共要栽多少棵树？`,
                answer: `${length / gap + 1} 棵`
            };
        }
    },

    cycle: {
        name: '周期问题',
        generate() {
            const useColor = Math.random() < 0.5;
            const units = useColor
                ? pick([['红', '黄', '蓝'], ['红', '黄', '蓝', '绿']])
                : ['△', '○', '□'];
            const label = useColor ? '彩旗' : '图形';
            const n = randInt(12, 40);
            const unitLength = units.length;
            const target = units[(n - 1) % unitLength];

            if (Math.random() < 0.5) {
                const question = useColor
                    ? `按“${units.join(' ')}”的顺序重复排列彩旗，第 ${n} 面彩旗是什么颜色？`
                    : `按“${units.join(' ')}”的顺序重复排列图形，第 ${n} 个图形是什么？`;
                return {
                    text: question,
                    answer: useColor ? `${target}色` : target
                };
            }

            const ask = pick(units);
            let count = Math.floor(n / unitLength) * units.filter(unit => unit === ask).length;
            for (let i = 0; i < n % unitLength; i++) {
                if (units[i] === ask) count++;
            }
            return {
                text: `按“${units.join(' ')}”的顺序重复排列${label}，前 ${n} 个${label}中有多少个是${ask}？`,
                answer: `${count} 个`
            };
        }
    },

    age: {
        name: '年龄问题',
        generate() {
            const child = pick(['小明', '小红', '小华', '小丽']);
            const parent = pick(['爸爸', '妈妈']);
            const childAge = randInt(6, 11);
            const times = randInt(2, 4);
            const years = randInt(1, 8);
            const parentAge = times * (childAge + years) - years;
            return {
                text: `${child}今年 ${childAge} 岁，${parent}今年 ${parentAge} 岁。几年后${parent}的年龄是${child}的 ${times} 倍？`,
                answer: `${years} 年后`
            };
        }
    },

    advancedSwap: {
        name: '多步等量代换',
        generate() {
            const times = randInt(2, 3);
            const apples = randInt(1, 3);
            const pears = randInt(2, 4);
            const unit = pickStep(10, 50, 5);
            const total = (apples + pears * times) * unit;
            return {
                text: `${apples} 个苹果和 ${pears} 个梨一共重 ${total} 克。1 个梨的质量是 1 个苹果的 ${times} 倍，1 个苹果重多少克？1 个梨重多少克？`,
                answer: `苹果 ${unit} 克，梨 ${times * unit} 克`
            };
        }
    },

    comboSet: {
        name: '搭配与集合',
        generate() {
            if (Math.random() < 0.5) {
                const topCount = randInt(2, 5);
                const bottomCount = randInt(2, 5);
                const top = pick(['上衣', '帽子']);
                const bottom = pick(['裤子', '裙子']);
                return {
                    text: `有 ${topCount} 件不同的${top}和 ${bottomCount} 条不同的${bottom}，一件${top}配一条${bottom}，一共有多少种不同的搭配？`,
                    answer: `${topCount * bottomCount} 种`
                };
            }

            const chinese = randInt(10, 25);
            const math = randInt(8, 20);
            const both = randInt(3, Math.min(chinese, math) - 1);
            return {
                text: `参加语文小组的有 ${chinese} 人，参加数学小组的有 ${math} 人，两个小组都参加的有 ${both} 人。参加这两个小组的一共有多少人？`,
                answer: `${chinese + math - both} 人`
            };
        }
    },

    multiStep: {
        name: '多步应用题',
        generate() {
            const mode = randInt(1, 4);

            if (mode === 1) {
                const perBox = randInt(12, 30);
                const boxes = randInt(3, 8);
                const drank = randInt(5, perBox + 10);
                return {
                    text: `每箱有 ${perBox} 瓶饮料，买来 ${boxes} 箱，喝掉 ${drank} 瓶，还剩多少瓶？`,
                    answer: `${perBox * boxes - drank} 瓶`
                };
            }

            if (mode === 2) {
                const plates = randInt(2, 8);
                const perPlate = randInt(3, 15);
                const given = randInt(5, 20);
                const total = plates * perPlate + given;
                return {
                    text: `有 ${total} 个苹果，送给邻居 ${given} 个，剩下的平均装在 ${plates} 个盘子里，每个盘子装多少个？`,
                    answer: `${perPlate} 个`
                };
            }

            if (mode === 3) {
                const unitPrice = randInt(3, 12);
                const first = randInt(2, 5);
                const second = randInt(6, 9);
                return {
                    text: `${first} 支同样的笔要 ${unitPrice * first} 元，买 ${second} 支这样的笔要多少元？`,
                    answer: `${unitPrice * second} 元`
                };
            }

            const origin = randInt(200, 500);
            const lent = randInt(20, 90);
            const returned = randInt(10, 50);
            return {
                text: `图书馆原来有故事书 ${origin} 本，上午借出 ${lent} 本，下午又还回 ${returned} 本，现在有多少本？`,
                answer: `${origin - lent + returned} 本`
            };
        }
    }
};

const ALL_TEMPLATES = Object.assign({}, BASE_TEMPLATES, EXT_TEMPLATES);

/* ==================== 出题 ==================== */

function makeQuestion(key, seen) {
    // 同一份卷子内尽量不出重复题面
    for (let attempt = 0; attempt < 30; attempt++) {
        const question = ALL_TEMPLATES[key].generate();
        if (!seen.has(question.text)) {
            seen.add(question.text);
            return question;
        }
    }
    return ALL_TEMPLATES[key].generate();
}

function buildQuestions(type, count) {
    const seen = new Set();
    const questions = [];

    let keys;
    if (type === 'all') {
        keys = shuffle(Object.keys(BASE_TEMPLATES));
    } else if (type === 'extAll') {
        keys = shuffle(Object.keys(EXT_TEMPLATES));
    } else {
        while (questions.length < count) {
            questions.push(makeQuestion(type, seen));
        }
        return questions;
    }

    let index = 0;
    while (questions.length < count) {
        questions.push(makeQuestion(keys[index % keys.length], seen));
        index++;
    }
    return shuffle(questions);
}

/* ==================== 渲染 ==================== */

function renderTypeList() {
    const baseList = document.getElementById('typeList');
    const extList = document.getElementById('extTypeList');

    const allItem = document.createElement('li');
    allItem.dataset.value = 'all';
    allItem.textContent = '全部混合';
    baseList.appendChild(allItem);

    Object.keys(BASE_TEMPLATES).forEach(key => {
        const item = document.createElement('li');
        item.dataset.value = key;
        item.textContent = BASE_TEMPLATES[key].name;
        baseList.appendChild(item);
    });

    const extAllItem = document.createElement('li');
    extAllItem.dataset.value = 'extAll';
    extAllItem.textContent = '拓展题混合';
    extList.appendChild(extAllItem);

    Object.keys(EXT_TEMPLATES).forEach(key => {
        const item = document.createElement('li');
        item.dataset.value = key;
        item.textContent = EXT_TEMPLATES[key].name;
        extList.appendChild(item);
    });

    baseList.querySelector('li').classList.add('active');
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

    const listItems = document.querySelectorAll('.type-list li');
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
