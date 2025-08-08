const form = document.getElementById('todo-form');
const titleInput = document.getElementById('title');
const categoryInput = document.getElementById('category');
const dueDateInput = document.getElementById('due-date');
const list = document.getElementById('todo-list');
const filterSelect = document.getElementById('filter-status');
const searchInput = document.getElementById('search-category');
const searchBtn = document.getElementById('search-btn');
const resetBtn = document.getElementById('reset-search');

let currentSearch = ''; // Untuk menyimpan keyword
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let editIndex = null;


function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos(filter = 'all') {
  const tableBody = document.querySelector('#todo-list tbody');
  tableBody.innerHTML = '';

  const filtered = todos.filter(todo => {
    const matchFilter = filter === 'all' || todo.status === filter;
    const search = currentSearch.toLowerCase();
    const matchSearch =
      search === '' ||
      (todo.title && todo.title.toLowerCase().includes(search)) ||
      (todo.category && todo.category.toLowerCase().includes(search)) ||
      (todo.dueDate && todo.dueDate.toLowerCase().includes(search));
    return matchFilter && matchSearch;
  });

  // Kalau tidak ada todo yang sesuai
  if (filtered.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'No to-do found';
    cell.style.textAlign = 'center';
    cell.style.color = '#888';
    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  // Render data kalau ada
  filtered.forEach((todo, index) => {
    const row = document.createElement('tr');

    row.innerHTML = `
      <td><strong>${todo.title}</strong></td>
      <td>${todo.category}</td>
      <td>${todo.dueDate}</td>
      <td>${todo.status}</td>
      <td class="todo-buttons">
        <button class="done">${todo.status === 'pending' ? '✅' : '↺'}</button>
        <button class="edit">✏️</button>
        <button class="delete">🗑️</button>
      </td>
    `;

    row.querySelector('.done').addEventListener('click', () => {
      todos[index].status = todo.status === 'pending' ? 'completed' : 'pending';
      saveTodos();
      renderTodos(filterSelect.value);
    });

    row.querySelector('.delete').addEventListener('click', () => {
      todos.splice(index, 1);
      saveTodos();
      renderTodos(filterSelect.value);
    });

    row.querySelector('.edit').addEventListener('click', () => {
      titleInput.value = todo.title;
      categoryInput.value = todo.category;
      dueDateInput.value = todo.dueDate;
      editIndex = index;
      form.querySelector('button').textContent = 'Update';
    });

    tableBody.appendChild(row);
  });
}


form.addEventListener('submit', e => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const dueDate = dueDateInput.value;
  const category = categoryInput.value.trim();

  if (!title) {
    showToast('⚠️ Please enter a Title!', '#e3342f');
    return;
  }
  if (!category) {
    showToast('⚠️ Please enter a Category!', '#e3342f');
    return;
  }
  if (!dueDate) {
    showToast('⚠️ Please select a Due Date!', '#e3342f');
    return;
  }

  if (editIndex !== null) {
    todos[editIndex] = { title, dueDate, category, status: 'pending' };
    showToast('✅ To-Do updated!');
    editIndex = null;
    form.querySelector('button').textContent = 'Add';
  } else {
    todos.push({ title, dueDate, category, status: 'pending' });
    showToast('✅ To-Do added successfully!');
  }

  saveTodos();
  renderTodos(filterSelect.value);
  form.reset();
});

function showToast(message, color = '#38c172') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.style.backgroundColor = color;
  toast.classList.remove('hidden');
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 400); // tunggu animasi naik
  }, 2500);
}


// Theme toggle
const themeBtn = document.getElementById('toggle-theme');

themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

window.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeBtn.textContent = '☀️';
  }
  renderTodos(); // initial render
});

filterSelect.addEventListener('change', () => renderTodos(filterSelect.value));

searchInput.addEventListener('input', () => {
  currentSearch = searchInput.value.trim();
  renderTodos(filterSelect.value);
});
