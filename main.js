import { questions } from './questions.js';
import { processAnswers } from './score.js';
import { typeWriter } from './effects.js'; // 導入獨立的特效模組

let currentIndex = 0;
const userAnswers = [];

// DOM 元素
const introPage = document.getElementById('intro-page');
const questionPage = document.getElementById('question-page');
const resultPage = document.getElementById('result-page');
const qText = document.getElementById('question-text');
const qNum = document.getElementById('question-number');
const progressFill = document.getElementById('progress-fill');
const optButtons = document.querySelectorAll('.opt-btn');

// --- 測驗控制邏輯 ---

/**
 * 開始測驗：從介紹頁切換至答題頁
 */
document.getElementById('start-btn').addEventListener('click', () => {
    introPage.classList.add('hidden');
    questionPage.classList.remove('hidden');
    renderQuestion();
});

/**
 * 渲染當前問題：包含進度條更新與打字機特效
 */
function renderQuestion() {
    const q = questions[currentIndex];
    
    // 1. 更新題號文字
    qNum.innerText = `問題 ${currentIndex + 1} / ${questions.length}`;
    
    // 2. 更新進度條長度
    const progressPercent = (currentIndex / questions.length) * 100;
    progressFill.style.width = `${progressPercent}%`;

    // 3. 暫時禁用按鈕，直到字打完（避免使用者沒看題目就狂點）
    setButtonsDisabled(true);

    // 4. 呼叫 effects.js 的打字機特效
    // 參數：目標元素, 題目文字, 速度(ms), 完成後的回呼函式
    typeWriter(qText, q.text, 60, () => {
        setButtonsDisabled(false); // 打字完成後啟用按鈕
    });
}

/**
 * 監聽所有選項按鈕的點擊事件
 */
optButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // 取得使用者選擇的分數 (1-5)
        const val = parseInt(e.currentTarget.dataset.value);
        const q = questions[currentIndex];
        
        // 正反向計分邏輯
        // 如果是反向題 (minus)，分數轉換為: 1->5, 2->4, 3->3, 4->2, 5->1
        const finalScore = q.keyed === 'minus' ? 6 - val : val;
        
        // 儲存答案
        userAnswers.push({
            domain: q.domain,
            facet: q.facet,
            score: finalScore
        });

        nextStep();
    });
});

/**
 * 跳轉下一題或結束測驗
 */
function nextStep() {
    currentIndex++;
    if (currentIndex < questions.length) {
        renderQuestion();
    } else {
        finishTest();
    }
}

/**
 * 結束測驗：計算分數並渲染結果頁面
 */
function finishTest() {
    questionPage.classList.add('hidden');
    resultPage.classList.remove('hidden');
    
    // 使用 score.js 的邏輯處理原始答案
    const results = processAnswers(userAnswers);
    const container = document.getElementById('results-container');
    const domainNames = { 
        'N': '神經質 (Neuroticism)', 
        'E': '外向性 (Extraversion)', 
        'O': '開放性 (Openness)', 
        'A': '宜人性 (Agreeableness)', 
        'C': '盡責性 (Conscientiousness)' 
    };

    container.innerHTML = ''; // 清空內容

    // 遍歷五大維度結果並生成 HTML
    for (const [key, info] of Object.entries(results)) {
        const div = document.createElement('div');
        div.className = 'res-domain card';
        
        // 根據平均分數顯示結果等級 (high/low/neutral)
        div.innerHTML = `
            <h3>${domainNames[key] || key} 
                <span class="badge ${info.result}">${info.result.toUpperCase()}</span>
            </h3>
            <p>平均分數：${(info.score / info.count).toFixed(2)} / 5.00</p>
            <div class="facet-details">
                ${Object.entries(info.facets).map(([fId, fInfo]) => `
                    <small>子特質 ${fId}: ${fInfo.result} (${fInfo.score}分)</small>
                `).join(' | ')}
            </div>
        `;
        container.appendChild(div);
    }
}

/**
 * 輔助函式：切換所有選項按鈕的可點擊狀態
 */
function setButtonsDisabled(disabled) {
    optButtons.forEach(btn => {
        btn.disabled = disabled;
        btn.style.opacity = disabled ? "0.5" : "1";
        btn.style.cursor = disabled ? "not-allowed" : "pointer";
    });
}