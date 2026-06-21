// TaskFlow Application Logic

const API_URL = '/api/tasks';
let allTasks = [];
let draggedTaskId = null;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const priorityFilter = document.getElementById('priorityFilter');
const btnOpenAddModal = document.getElementById('btnOpenAddModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnCancelModal = document.getElementById('btnCancelModal');
const taskModal = document.getElementById('taskModal');
const taskForm = document.getElementById('taskForm');
const modalTitle = document.getElementById('modalTitle');
const toastContainer = document.getElementById('toastContainer');

// Board Lists
const listTodo = document.getElementById('list-todo');
const listInProgress = document.getElementById('list-inprogress');
const listCompleted = document.getElementById('list-completed');

// Counts
const countTodo = document.getElementById('count-todo');
const countInProgress = document.getElementById('count-inprogress');
const countCompleted = document.getElementById('count-completed');

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Modal controls
    btnOpenAddModal.addEventListener('click', () => openModal());
    btnCloseModal.addEventListener('click', closeModal);
    btnCancelModal.addEventListener('click', closeModal);
    taskForm.addEventListener('submit', handleFormSubmit);

    // Search and Filters
    searchInput.addEventListener('input', debounce(fetchTasks, 300));
    priorityFilter.addEventListener('change', fetchTasks);

    // Close modal when clicking outside the content
    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) closeModal();
    });

    // Drag events for column containers to handle hover visual cues
    document.querySelectorAll('.task-list').forEach(list => {
        list.addEventListener('dragenter', (e) => {
            list.closest('.board-column').classList.add('drag-over');
        });
        
        list.addEventListener('dragleave', (e) => {
            // Check if leaving to outside the column
            const rect = list.closest('.board-column').getBoundingClientRect();
            if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
                list.closest('.board-column').classList.remove('drag-over');
            }
        });
    });
}

// Fetch Tasks from API
async function fetchTasks() {
    const searchVal = searchInput.value;
    const priorityVal = priorityFilter.value;
    
    let url = `${API_URL}?`;
    if (searchVal) url += `search=${encodeURIComponent(searchVal)}&`;
    if (priorityVal) url += `priority=${encodeURIComponent(priorityVal)}&`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Görevler yüklenirken bir hata oluştu.');
        const result = await response.json();
        if (result && result.isSuccess) {
            allTasks = result.data || [];
        } else {
            throw new Error((result && result.message) || 'Görevler yüklenirken bir hata oluştu.');
        }
        renderBoard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Render Kanban Board
function renderBoard() {
    // Clear lists
    listTodo.innerHTML = '';
    listInProgress.innerHTML = '';
    listCompleted.innerHTML = '';

    let todoCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;

    allTasks.forEach(task => {
        const card = createTaskCard(task);
        
        if (task.status === 'Todo') {
            listTodo.appendChild(card);
            todoCount++;
        } else if (task.status === 'InProgress') {
            listInProgress.appendChild(card);
            inProgressCount++;
        } else if (task.status === 'Completed') {
            listCompleted.appendChild(card);
            completedCount++;
        }
    });

    // Update Counts
    countTodo.textContent = todoCount;
    countInProgress.textContent = inProgressCount;
    countCompleted.textContent = completedCount;

    // Render Empty States if counts are 0
    checkEmptyState(listTodo, 'Yapılacak görev bulunamadı.');
    checkEmptyState(listInProgress, 'Şu an devam eden görev yok.');
    checkEmptyState(listCompleted, 'Henüz tamamlanan görev yok.');
}

// Check and Render Empty States
function checkEmptyState(container, message) {
    if (container.children.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <path d="M9 17h6" />
                    <path d="M9 12h6" />
                    <path d="M9 8h6" />
                </svg>
                <p>${message}</p>
            </div>
        `;
    }
}

// Create Task Card DOM Element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.setAttribute('data-id', task.id);
    
    // Drag event listeners
    card.addEventListener('dragstart', (e) => {
        draggedTaskId = task.id;
        card.classList.add('dragging');
        e.dataTransfer.setData('text/plain', task.id);
    });

    card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        document.querySelectorAll('.board-column').forEach(col => col.classList.remove('drag-over'));
    });

    // Priority label mapping
    const priorityLabels = { 'Low': 'Düşük', 'Medium': 'Orta', 'High': 'Yüksek' };
    const priorityLabel = priorityLabels[task.priority] || task.priority;

    // Date calculations
    let dateHtml = '';
    if (task.dueDate) {
        const dueDateObj = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0,0,0,0);
        
        const formattedDate = dueDateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
        
        let overdueClass = '';
        if (dueDateObj < today && task.status !== 'Completed') {
            overdueClass = 'overdue';
        }
        
        dateHtml = `
            <div class="due-date ${overdueClass}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>${formattedDate}</span>
            </div>
        `;
    }

    // Quick shifting buttons for accessibility and mobile support
    const leftArrow = task.status !== 'Todo' ? `<button class="shift-btn" onclick="quickShift(${task.id}, '${getPreviousStatus(task.status)}')">◀</button>` : '';
    const rightArrow = task.status !== 'Completed' ? `<button class="shift-btn" onclick="quickShift(${task.id}, '${getNextStatus(task.status)}')">▶</button>` : '';

    card.innerHTML = `
        <div class="task-card-header">
            <span class="task-priority-badge priority-${task.priority.toLowerCase()}">${priorityLabel}</span>
            <div class="card-actions">
                <button class="action-btn edit-btn" onclick="editTask(${task.id})" title="Düzenle">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 20h9"></path>
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
                    </svg>
                </button>
                <button class="action-btn delete-btn" onclick="deleteTask(${task.id})" title="Sil">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        </div>
        <h3>${escapeHtml(task.title)}</h3>
        <p>${escapeHtml(task.description || 'Açıklama belirtilmemiş.')}</p>
        <div class="task-card-footer">
            ${dateHtml}
            <div class="quick-shift">
                ${leftArrow}
                ${rightArrow}
            </div>
        </div>
    `;

    return card;
}

// Drag & Drop Handler Functions
function allowDrop(e) {
    e.preventDefault();
}

async function drop(e, targetStatus) {
    e.preventDefault();
    document.querySelectorAll('.board-column').forEach(col => col.classList.remove('drag-over'));
    
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = allTasks.find(t => t.id == taskId);
    if (!task || task.status === targetStatus) return;

    // Save previous status in case of failure
    const prevStatus = task.status;
    task.status = targetStatus;
    
    // Optimistic UI Update
    renderBoard();

    try {
        const response = await fetch(`${API_URL}/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (!response.ok) throw new Error('Görev güncellenirken sunucu hatası oluştu.');
        showToast('Görev durumu güncellendi.', 'success');
    } catch (error) {
        // Rollback on error
        task.status = prevStatus;
        renderBoard();
        showToast(error.message, 'error');
    }
}

// Quick Shift for Buttons
async function quickShift(id, targetStatus) {
    const task = allTasks.find(t => t.id == id);
    if (!task) return;

    const prevStatus = task.status;
    task.status = targetStatus;
    renderBoard();

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (!response.ok) throw new Error('Görev güncellenirken sunucu hatası oluştu.');
        showToast('Görev durumu güncellendi.', 'success');
    } catch (error) {
        task.status = prevStatus;
        renderBoard();
        showToast(error.message, 'error');
    }
}

// Helper methods for status shifting logic
function getPreviousStatus(status) {
    if (status === 'InProgress') return 'Todo';
    if (status === 'Completed') return 'InProgress';
    return 'Todo';
}

function getNextStatus(status) {
    if (status === 'Todo') return 'InProgress';
    if (status === 'InProgress') return 'Completed';
    return 'Completed';
}

// Open Form Modal (Add / Edit Mode)
function openModal(task = null) {
    taskForm.reset();
    
    if (task) {
        modalTitle.textContent = 'Görevi Düzenle';
        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description || '';
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskStatus').value = task.status;
        
        if (task.dueDate) {
            // Format ISO datetime string to YYYY-MM-DD for date input
            const dateStr = task.dueDate.split('T')[0];
            document.getElementById('taskDueDate').value = dateStr;
        } else {
            document.getElementById('taskDueDate').value = '';
        }
    } else {
        modalTitle.textContent = 'Yeni Görev Oluştur';
        document.getElementById('taskId').value = '';
        document.getElementById('taskStatus').value = 'Todo';
        document.getElementById('taskPriority').value = 'Medium';
    }

    taskModal.classList.add('active');
}

// Close Form Modal
function closeModal() {
    taskModal.classList.remove('active');
    taskForm.reset();
}

// Handle Form Submission (Add or Update Task)
async function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('taskId').value;
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const dueDateVal = document.getElementById('taskDueDate').value;

    if (!title) {
        showToast('Lütfen görev başlığı girin.', 'error');
        return;
    }

    const payload = {
        title,
        description,
        priority,
        status,
        dueDate: dueDateVal ? new Date(dueDateVal).toISOString() : null
    };

    try {
        let response;
        if (id) {
            // Edit Mode
            payload.id = parseInt(id);
            // Fetch the createdDate from existing local task to keep it correct
            const existing = allTasks.find(t => t.id == id);
            if (existing) payload.createdAt = existing.createdAt;

            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Görev güncellenemedi.');
            showToast('Görev başarıyla güncellendi.', 'success');
        } else {
            // Create Mode
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Yeni görev oluşturulamadı.');
            showToast('Yeni görev başarıyla eklendi.', 'success');
        }

        closeModal();
        fetchTasks();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Trigger Edit Mode
function editTask(id) {
    const task = allTasks.find(t => t.id === id);
    if (task) {
        openModal(task);
    }
}

// Delete Task
async function deleteTask(id) {
    if (!confirm('Bu görevi silmek istediğinize emin misiniz?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Görev silinirken hata oluştu.');
        
        showToast('Görev başarıyla silindi.', 'success');
        fetchTasks();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Debounce helper for search
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// Toast notification helper
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = '';
    if (type === 'success') {
        icon = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
        `;
    } else if (type === 'error') {
        icon = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
        `;
    } else {
        icon = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
        `;
    }

    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove toast after delay
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// Escape HTML utility to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}
