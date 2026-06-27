// Переменные для хранения состояния сессии
let currentStep = 0; // 0 - ждем настроение, 1 - ждем факторы
let currentMood = 0; // Текущее настроение (временное)

// Добавление сообщения в чат
function addMessage(text, isUser = false) {
    const chat = document.getElementById('chat');
    const message = document.createElement('div');
    message.className = isUser ? 'message user' : 'message bot';
    message.textContent = text;
    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
}

// Отправка сообщения
function sendMessage() {
    const input = document.getElementById('userInput');
    const text = input.value.trim();
    
    if (text === '') {
        alert('Введите сообщение!');
        return;
    }
    
    addMessage(text, true);
    processAnswer(text);
    input.value = '';
}

// Обработка ответа пользователя
function processAnswer(answer) {
    if (currentStep === 0) {
        // Шаг 1: Получаем оценку настроения (строгая проверка)
        const trimmed = answer.trim();
        if (/^[1-5]$/.test(trimmed)) {
            const mood = parseInt(trimmed, 10);
            currentMood = mood;
            currentStep = 1;
            addMessage("Принято! Настроение: " + mood + "/5");
            addMessage("Что повлияло?");
            addMessage("1 - Работа/учеба");
            addMessage("2 - Отдых");
            addMessage("3 - Общение");
            addMessage("4 - Здоровье");
            addMessage("5 - Другое");
        } else {
            addMessage("Только число от 1 до 5!");
        }
    } else if (currentStep === 1) {
        // Шаг 2: Получаем факторы
        const factors = answer.split(',').map(f => f.trim()).filter(f => f !== '');
        
        if (factors.length > 0) {
            // Отправляем данные на сервер
            saveMoodToServer(currentMood, factors);
        } else {
            addMessage("Введите хотя бы один фактор!");
        }
    }
}

// Сохранение записи на сервере
async function saveMoodToServer(mood, factors) {
    try {
        const response = await fetch('/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mood: mood, factors: factors })
        });
        const data = await response.json();
        addMessage("Данные сохранены в базе!");
        // Возвращаемся к началу
        currentStep = 0;
        setTimeout(() => {
            addMessage("Введите новое настроение (1-5):");
        }, 1000);
    } catch (error) {
        console.error('Ошибка сохранения:', error);
        addMessage("Ошибка при сохранении. Попробуйте позже.");
    }
}

// Показать статистику (получаем с сервера)
async function showStats() {
    const statsDiv = document.getElementById('stats');
    statsDiv.innerHTML = "<div class='stat-item'>Загрузка...</div>";
    
    try {
        const response = await fetch('/stats');
        const data = await response.json();
        
        const stats = data.stats;
        const moods = data.moods;
        
        if (stats.total === 0) {
            statsDiv.innerHTML = "<div class='stat-item'>Нет данных для статистики</div>";
            return;
        }
        
        const total = stats.total;
        const avgMood = stats.avg_mood.toFixed(1);
        
        // Распределение настроений
        const moodCounts = {1:0, 2:0, 3:0, 4:0, 5:0};
        moods.forEach(entry => {
            moodCounts[entry.mood]++;
        });
        
        // Факторы
        const factorCounts = {};
        moods.forEach(entry => {
            entry.factors.forEach(factor => {
                factorCounts[factor] = (factorCounts[factor] || 0) + 1;
            });
        });
        
        // Формируем HTML
        let statsHTML = "<h3>Статистика</h3>";
        
        statsHTML += `
            <div class="stat-item"><strong>Всего записей:</strong> ${total}</div>
            <div class="stat-item"><strong>Среднее настроение:</strong> ${avgMood}/5</div>
        `;
        
        statsHTML += "<h4>Настроения:</h4>";
        for (let i = 1; i <= 5; i++) {
            const count = moodCounts[i];
            const percent = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
            const labels = ['Очень плохо', 'Плохо', 'Нормально', 'Хорошо', 'Отлично'];
            
            statsHTML += `
                <div class="stat-item">
                    ${i} - ${labels[i-1]}: ${count} записей
                    <div class="mood-bar">
                        <div class="mood-fill" style="width: ${percent}%"></div>
                    </div>
                    ${percent}%
                </div>
            `;
        }
        
        statsHTML += "<h4>Факторы влияния:</h4>";
        for (const [factor, count] of Object.entries(factorCounts)) {
            const percent = ((count / total) * 100).toFixed(1);
            statsHTML += `<div class="stat-item">${factor}: ${count} раз (${percent}%)</div>`;
        }
        
        // Рекомендации с сервера
        statsHTML += "<h4>Рекомендации:</h4>";
        statsHTML += "<div class='recommendation'>";
        stats.recommendations.forEach(rec => {
            statsHTML += rec + "<br>";
        });
        statsHTML += "</div>";
        
        statsDiv.innerHTML = statsHTML;
        
    } catch (error) {
        console.error('Ошибка получения статистики:', error);
        statsDiv.innerHTML = "<div class='stat-item'>Ошибка загрузки статистики</div>";
    }
}

// Сброс данных (очистка базы)
async function resetData() {
    if (!confirm("Удалить все данные?")) return;
    
    try {
        const response = await fetch('/clear', { method: 'POST' });
        const data = await response.json();
        document.getElementById('stats').innerHTML = "<div class='stat-item'>Данные удалены</div>";
        addMessage("Все данные сброшены");
    } catch (error) {
        console.error('Ошибка очистки:', error);
        addMessage("Ошибка при очистке базы");
    }
}

// Обработка нажатия Enter
document.getElementById('userInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Запуск при загрузке страницы
window.onload = function() {
    addMessage("Привет! Оцени свое настроение от 1 до 5:");
    addMessage("1 - Очень плохо");
    addMessage("2 - Плохо"); 
    addMessage("3 - Нормально");
    addMessage("4 - Хорошо");
    addMessage("5 - Отлично");
};