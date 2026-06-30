let todos = [];
let currentFilter = 'all';

// Selectores del DOM
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const pendingCounter = document.getElementById('pending-counter');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

document.addEventListener('DOMContentLoaded', () => {
    // Recuperar datos guardados de localStorage si existen
    const storedTodos = localStorage.getItem('todos');
    if (storedTodos) {
        todos = JSON.parse(storedTodos);
    }
    render();
});

// Agregar tarea
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false
    };

    todos.push(newTodo);
    saveAndRender();
    todoForm.reset();
});

// Guardar en LocalStorage y Renderizar Cambios
function saveAndRender() {
    localStorage.setItem('todos', JSON.stringify(todos));
    render();
}

// Renderizar las tareas filtradas en pantalla
function render() {
    todoList.innerHTML = '';

    // Aplicar Filtros
    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'pending') return !todo.completed;
        if (currentFilter === 'completed') return todo.completed;
        return true;
    });

    // Elementos dinámicos
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-left">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
            </div>
            <button class="delete-btn" title="Eliminar tarea">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;

        todoList.appendChild(li);
    });

    // Actualizar Contador de Pendientes
    const pendingCount = todos.filter(t => !t.completed).length;
    pendingCounter.textContent = `${pendingCount} pendiente${pendingCount !== 1 ? 's' : ''}`;
}

todoList.addEventListener('click', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    const id = parseInt(item.dataset.id);

    // Caso A: Cambiar Estado (Checkbox)
    if (e.target.classList.contains('todo-checkbox')) {
        todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveAndRender();
    }

    // Caso B: Eliminar Tarea Individual
    if (e.target.closest('.delete-btn')) {
        todos = todos.filter(t => t.id !== id);
        saveAndRender();
    }

    // Caso C: Edición Inline al hacer click en el texto
    if (e.target.classList.contains('todo-text')) {
        const textSpan = e.target;
        const todo = todos.find(t => t.id === id);

        if (todo.completed) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'edit-input';
        input.value = todo.text;

        // Reemplazar texto por el input
        textSpan.replaceWith(input);
        input.focus();

        // Guardar cambios al salir del input (blur) o presionar Enter
        const finishEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                todo.text = newText;
                saveAndRender();
            } else {
                render();
            }
        };

        input.addEventListener('blur', finishEdit);
        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') finishEdit();
        });
    }
});

// Filtrado de estados
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        render();
    });
});

// Limpiar todas las completadas de golpe
clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(t => !t.completed);
    saveAndRender();
});

// Utilidad para evitar Inyección de Código (XSS) mediante textos maliciosos
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}