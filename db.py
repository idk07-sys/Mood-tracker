import sqlite3
import datetime

# Создаем базу данных
conn = sqlite3.connect('mood.db')
cursor = conn.cursor()

# Создаем таблицу
cursor.execute('''
CREATE TABLE IF NOT EXISTS moods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mood INTEGER,
    factors TEXT,
    date TEXT
)
''')

conn.commit()
conn.close()

# Функции для работы с БД
def save_mood(mood, factors):
    conn = sqlite3.connect('mood.db')
    cursor = conn.cursor()
    
    cursor.execute('''
    INSERT INTO moods (mood, factors, date)
    VALUES (?, ?, ?)
    ''', (mood, str(factors), datetime.datetime.now().strftime("%Y-%m-%d %H:%M")))
    
    conn.commit()
    conn.close()
    return "Сохранено!"

def get_all_moods():
    conn = sqlite3.connect('mood.db')
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM moods ORDER BY date DESC')
    rows = cursor.fetchall()
    
    conn.close()
    
    moods = []
    for row in rows:
        moods.append({
            'id': row[0],
            'mood': row[1],
            'factors': eval(row[2]),  # преобразуем строку обратно в список
            'date': row[3]
        })
    
    return moods

def get_recommendations(total, avg_mood, moods):
    """Конкретные советы для улучшения настроения"""
    if total == 0:
        return ["Начни отслеживать настроение!"]
    
    recommendations = []
    
    # Конкретные действия по среднему настроению
    if avg_mood < 2:
        recommendations.append(" Срочные меры:")
        recommendations.append("- Выпей теплого чая с медом")
        recommendations.append("- Сделай 10 глубоких вдохов")
        recommendations.append("- Посмотри смешное видео 5 минут")
        recommendations.append("- Позвони близкому человеку")
        
    elif avg_mood < 3:
        recommendations.append(" Что может помочь:")
        recommendations.append("- Включи любимую песню")
        recommendations.append("- Съешь что-то вкусное")
        recommendations.append("- Пройдись 15 минут на улице")
        recommendations.append("- Запиши 3 хорошие вещи за сегодня")
        
    elif avg_mood < 4:
        recommendations.append(" Для поддержания:")
        recommendations.append("- Спланируй что-то приятное на завтра")
        recommendations.append("- Похвали себя за что-то")
        recommendations.append("- Сделай небольшую зарядку")
        recommendations.append("- Улыбнись своему отражению")
        
    else:
        recommendations.append(" Отлично! Поделись с другими:")
        recommendations.append("- Сделай комплимент незнакомцу")
        recommendations.append("- Помоги кому-то с мелкой задачей")
        recommendations.append("- Поделись позитивом в соцсетях")
        recommendations.append("- Запланируй активность на выходные")
    
    # Дополнительный совет на основе последней записи
    if moods and len(moods) > 0:
        last_mood = moods[0]['mood']
        if last_mood <= 2:
            recommendations.append("\n После плохого дня:")
            recommendations.append("- Прими теплую ванну")
            recommendations.append("- Ложись спать пораньше")
        elif last_mood >= 4:
            recommendations.append("\n После хорошего дня:")
            recommendations.append("- Запиши, что порадовало")
            recommendations.append("- Поблагодари кого-то")
    
    return recommendations

def get_stats():
    conn = sqlite3.connect('mood.db')
    cursor = conn.cursor()
    
    # Сколько всего записей
    cursor.execute('SELECT COUNT(*) FROM moods')
    total = cursor.fetchone()[0]
    
    # Среднее настроение
    cursor.execute('SELECT AVG(mood) FROM moods')
    avg_mood = cursor.fetchone()[0]
    
    conn.close()
    
    all_moods = get_all_moods()
    
    # Получаем рекомендации
    recommendations = get_recommendations(total, avg_mood if avg_mood else 0, all_moods)
    
    return {
        'total': total,
        'avg_mood': avg_mood if avg_mood else 0,
        'recommendations': recommendations
    }

def clear_all():
    conn = sqlite3.connect('mood.db')
    cursor = conn.cursor()
    
    cursor.execute('DELETE FROM moods')
    
    conn.commit()
    conn.close()
    
    return "Все удалено!"