from flask import Flask, request, jsonify, render_template
import json
import db
import os

app = Flask(__name__)

@app.route('/')
def project():
    return render_template('index.html')

@app.route('/save', methods=['POST'])
def save():
    data = request.json
    result = db.save_mood(data['mood'], data['factors'])
    return jsonify({"message": result})

@app.route('/stats')
def stats():
    stats = db.get_stats()
    all_moods = db.get_all_moods()
    
    return jsonify({
        "stats": stats,
        "moods": all_moods
    })

@app.route('/clear', methods=['POST'])
def clear():
    result = db.clear_all()
    return jsonify({"message": result})

if __name__ == '__main__':
    app.run(host="0.0.0.0", debug=True)