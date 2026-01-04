/**
 * 打字機效果模組
 *
 */

let typingTimer = null; // 用於儲存計時器，方便取消

/**
 * 執行打字機效果
 * @param {HTMLElement} element - 顯示文字的目標元素
 * @param {string} text - 要顯示的完整文字
 * @param {number} speed - 打字速度（毫秒）
 * @param {Function} callback - 打字完成後的點對點回呼（選填）
 */
export function typeWriter(element, text, speed = 60, callback = null) {
    // 如果之前還有沒跑完的打字任務，先清除它
    if (typingTimer) clearTimeout(typingTimer);
    
    let i = 0;
    element.innerHTML = ''; // 清空內容
    element.classList.add('cursor-blink'); // 加入 CSS 游標閃爍效果

    function typing() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            typingTimer = setTimeout(typing, speed);
        } else {
            element.classList.remove('cursor-blink'); // 打完字移除游標
            typingTimer = null;
            if (callback) callback(); // 執行完成後的回呼
        }
    }
    
    typing();
}