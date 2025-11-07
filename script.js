const API_BASE = 'http://127.0.0.1:5000';  // Backend URL
let editingStudentId = null;  // Track if we're editing

// Load and display all students on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
});

// Handle form submission (Add or Update)
document.getElementById('student-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const student = {
        id: document.getElementById('student-id').value,
        name: document.getElementById('name').value,
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        course: document.getElementById('course').value,
        year_level: document.getElementById('year-level').value,
        gpa: document.getElementById('gpa').value ? parseFloat(document.getElementById('gpa').value) : null
    };

    try {
        if (editingStudentId) {
            // Update
            await fetch(`${API_BASE}/students/${editingStudentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(student)
            });
            editingStudentId = null;
            document.getElementById('form-title').textContent = 'Add New Student';
            document.getElementById('submit-btn').textContent = 'Add Student';
            document.getElementById('cancel-btn').style.display = 'none';
        } else {
            // Add
            await fetch(`${API_BASE}/students`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(student)
            });
        }
        document.getElementById('student-form').reset();
        loadStudents();
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// Cancel edit
document.getElementById('cancel-btn').addEventListener('click', () => {
    editingStudentId = null;
    document.getElementById('student-form').reset();
    document.getElementById('form-title').textContent = 'Add New Student';
    document.getElementById('submit-btn').textContent = 'Add Student';
    document.getElementById('cancel-btn').style.display = 'none';
});

// Search students
document.getElementById('search-btn').addEventListener('click', async () => {
    const query = document.getElementById('search-query').value;
    if (!query) return loadStudents();
    try {
        const response = await fetch(`${API_BASE}/students/search?q=${encodeURIComponent(query)}`);
        const students = await response.json();
        displayStudents(students);
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// View all students
document.getElementById('view-all-btn').addEventListener('click', loadStudents);

// Load all students
async function loadStudents() {
    try {
        const response = await fetch(`${API_BASE}/students`);
        const students = await response.json();
        displayStudents(students);
    } catch (error) {
        alert('Error loading students: ' + error.message);
    }
}

// Display students in table
function displayStudents(students) {
    const tbody = document.getElementById('students-body');
    tbody.innerHTML = '';
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.age}</td>
            <td>${student.gender}</td>
            <td>${student.course}</td>
            <td>${student.year_level}</td>
            <td>${student.gpa !== null ? student.gpa.toFixed(2) : 'N/A'}</td>
            <td>
                <button class="action-btn" onclick="editStudent('${student.id}')">Edit</button>
                <button class="action-btn" onclick="deleteStudent('${student.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Edit student (populate form)
async function editStudent(id) {
    try {
        const response = await fetch(`${API_BASE}/students/${id}`);
        const student = await response.json();
        document.getElementById('student-id').value = student.id;
        document.getElementById('name').value = student.name;
        document.getElementById('age').value = student.age;
        document.getElementById('gender').value = student.gender;
        document.getElementById('course').value = student.course;
        document.getElementById('year-level').value = student.year_level;
        document.getElementById('gpa').value = student.gpa || '';
        editingStudentId = id;
        document.getElementById('form-title').textContent = 'Update Student';
        document.getElementById('submit-btn').textContent = 'Update Student';
        document.getElementById('cancel-btn').style.display = 'inline';
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Delete student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
        await fetch(`${API_BASE}/students/${id}`, { method: 'DELETE' });
        loadStudents();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}