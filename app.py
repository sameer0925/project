from flask import Flask, request, jsonify
import json
import os

app = Flask(__name__)
DATA_FILE = 'students.json'

# Load students from JSON file
def load_students():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return []

# Save students to JSON file
def save_students(students):
    with open(DATA_FILE, 'w') as f:
        json.dump(students, f, indent=4)

# Serve static files (HTML, CSS, JS)
@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/<path:path>')
def static_files(path):
    return app.send_static_file(path)

# API: Get all students
@app.route('/students', methods=['GET'])
def get_students():
    students = load_students()
    return jsonify(students)

# API: Add a new student
@app.route('/students', methods=['POST'])
def add_student():
    students = load_students()
    data = request.get_json()
    
    # Check for duplicate ID
    if any(s['id'] == data['id'] for s in students):
        return jsonify({'error': 'Student ID already exists'}), 400
    
    students.append(data)
    save_students(students)
    return jsonify({'message': 'Student added successfully'}), 201

# API: Get a single student by ID
@app.route('/students/<student_id>', methods=['GET'])
def get_student(student_id):
    students = load_students()
    student = next((s for s in students if s['id'] == student_id), None)
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    return jsonify(student)

# API: Update a student
@app.route('/students/<student_id>', methods=['PUT'])
def update_student(student_id):
    students = load_students()
    student = next((s for s in students if s['id'] == student_id), None)
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    
    data = request.get_json()
    student.update(data)
    save_students(students)
    return jsonify({'message': 'Student updated successfully'})

# API: Delete a student
@app.route('/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    students = load_students()
    student = next((s for s in students if s['id'] == student_id), None)
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    
    students.remove(student)
    save_students(students)
    return jsonify({'message': 'Student deleted successfully'})

# API: Search students by ID or name
@app.route('/students/search', methods=['GET'])
def search_students():
    query = request.args.get('q', '').lower()
    students = load_students()
    results = [s for s in students if query in s['id'].lower() or query in s['name'].lower()]
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True)