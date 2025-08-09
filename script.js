// Shared data realtime via LocalStorage
let questions = JSON.parse(localStorage.getItem('questions')) || [];
let textQuotes = JSON.parse(localStorage.getItem('textQuotes')) || [];
let videoQuotes = JSON.parse(localStorage.getItem('videoQuotes')) || [];

// Shared functions

function initMode() {
    if (localStorage.getItem('mode') === 'dark') {
        document.body.classList.add('dark');
        document.getElementById('toggle-mode').textContent = 'Switch Mode (Saiki: Dark)';
    }
    document.getElementById('toggle-mode').addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        document.getElementById('toggle-mode').textContent = isDark ? 'Switch Mode (Saiki: Dark)' : 'Switch Mode (Saiki: Light)';
        localStorage.setItem('mode', isDark ? 'dark' : 'light');
    });
}

function showToast(message) {
    const toast = document.getElementById('toast-notification');
    toast.textContent = message;
    toast.style.display = 'block';
    new Audio('data:audio/wav;base64,UklGRl9fAQABAAABA...').play(); // Beep sound sederhana, ganti yen pengen file asli
    setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

function saveToLocal(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Modal shared
let currentEditIndex = -1;
let currentType = '';
const modal = document.getElementById('modal');
const closeBtn = document.querySelector('.close');
closeBtn.addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

// Export/import di dashboard
function handleExportImport() {
    document.getElementById('export-data').addEventListener('click', () => {
        const data = { questions, textQuotes, videoQuotes };
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.json';
        a.click();
        showToast('Data diexport!');
    });

    document.getElementById('import-btn').addEventListener('click', () => {
        const file = document.getElementById('import-data').files[0];
        if (!file) return showToast('Pilih file dhisik, goblok!');
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = JSON.parse(e.target.result);
            questions = data.questions || [];
            textQuotes = data.textQuotes || [];
            videoQuotes = data.videoQuotes || [];
            saveToLocal('questions', questions);
            saveToLocal('textQuotes', textQuotes);
            saveToLocal('videoQuotes', videoQuotes);
            showToast('Data diimport! Refresh page.');
        };
        reader.readAsText(file);
    });
}

// Questions functions
let currentPage = 1;
const itemsPerPage = 5;

function renderQuestions() {
    const container = document.getElementById('questions-container');
    container.innerHTML = '';
    const filter = document.getElementById('search-input').value.toLowerCase();
    const sort = document.getElementById('sort-select').value;
    
    let filtered = questions.filter(q => q.question.toLowerCase().includes(filter));
    
    if (sort === 'date-desc') filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sort === 'date-asc') filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    else if (sort === 'alpha') filtered.sort((a, b) => a.question.localeCompare(b.question));
    
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    filtered.slice(start, end).forEach((q, relIndex) => {
        const absIndex = questions.indexOf(q);
        const box = document.createElement('div');
        box.classList.add('question-box');
        box.setAttribute('draggable', 'true');
        box.innerHTML = `
            <h3>${q.question}</h3>
            <p>${q.answer}</p>
            <span class="date">Ditambahke: ${new Date(q.date).toLocaleString()}</span>
            <button class="edit-btn" onclick="openEditModal(${absIndex}, 'question')">Edit</button>
            <button class="delete-btn" onclick="deleteItem(${absIndex}, 'question')">Delete</button>
        `;
        container.appendChild(box);
    });
    
    document.getElementById('page-info').textContent = `${currentPage} / ${Math.ceil(filtered.length / itemsPerPage)}`;
    document.getElementById('prev-page').disabled = currentPage === 1;
    document.getElementById('next-page').disabled = end >= filtered.length;
}

function setupPagination() {
    document.getElementById('prev-page').addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderQuestions(); } });
    document.getElementById('next-page').addEventListener('click', () => { currentPage++; renderQuestions(); });
}

function addQuestion() {
    const question = document.getElementById('new-question');
    const answer = document.getElementById('new-answer');
    if (!question.checkValidity() || !answer.checkValidity()) return showToast('Isi lengkap lan minimal, goblok!');
    questions.push({ question: question.value.trim(), answer: answer.value.trim(), date: new Date() });
    saveToLocal('questions', questions);
    question.value = '';
    answer.value = '';
    renderQuestions();
    showToast('Ditambahke sukses!');
}

function openEditModal(index, type) {
    currentEditIndex = index;
    currentType = type;
    if (type === 'question') {
        document.getElementById('modal-question').value = questions[index].question;
        document.getElementById('modal-answer').value = questions[index].answer;
    } else if (type === 'textQuote') {
        document.getElementById('modal-quote').value = textQuotes[index];
    } else if (type === 'videoQuote') {
        document.getElementById('modal-quote').value = videoQuotes[index];
    }
    modal.style.display = 'block';
}

document.getElementById('save-modal').addEventListener('click', () => {
    if (currentType === 'question') {
        questions[currentEditIndex].question = document.getElementById('modal-question').value.trim();
        questions[currentEditIndex].answer = document.getElementById('modal-answer').value.trim();
        questions[currentEditIndex].date = new Date();
        saveToLocal('questions', questions);
        renderQuestions();
    } else if (currentType === 'textQuote') {
        textQuotes[currentEditIndex] = document.getElementById('modal-quote').value.trim();
        saveToLocal('textQuotes', textQuotes);
        renderTextQuotes();
    } else if (currentType === 'videoQuote') {
        videoQuotes[currentEditIndex] = document.getElementById('modal-quote').value.trim();
        saveToLocal('videoQuotes', videoQuotes);
        renderVideoQuotes();
    }
    modal.style.display = 'none';
    showToast('Diedit sukses!');
});

function deleteItem(index, type) {
    if (!confirm('Yakin delete, rek?')) return;
    if (type === 'question') {
        questions.splice(index, 1);
        saveToLocal('questions', questions);
        renderQuestions();
    } else if (type === 'textQuote') {
        textQuotes.splice(index, 1);
        saveToLocal('textQuotes', textQuotes);
        renderTextQuotes();
    } else if (type === 'videoQuote') {
        videoQuotes.splice(index, 1);
        saveToLocal('videoQuotes', videoQuotes);
        renderVideoQuotes();
    }
    showToast('Dibusak!');
}

// Quotes functions
function switchQuotesSub(sub) {
    document.getElementById('quotes-text').style.display = sub === 'text' ? 'block' : 'none';
    document.getElementById('quotes-video').style.display = sub === 'video' ? 'block' : 'none';
    if (sub === 'text') renderTextQuotes();
    else renderVideoQuotes();
}

function renderTextQuotes() {
    const container = document.getElementById('text-quotes-container');
    container.innerHTML = '';
    textQuotes.forEach((q, index) => {
        const box = document.createElement('div');
        box.classList.add('quote-box');
        box.setAttribute('draggable', 'true');
        box.innerHTML = `
            <p>${q}</p>
            <button class="edit-btn" onclick="openEditModal(${index}, 'textQuote')">Edit</button>
            <button class="delete-btn" onclick="deleteItem(${index}, 'textQuote')">Delete</button>
        `;
        container.appendChild(box);
    });
}

document.getElementById('add-text-quote-btn').addEventListener('click', () => {
    const quote = document.getElementById('new-text-quote');
    if (!quote.checkValidity()) return showToast('Isi minimal 10 karakter, sial!');
    textQuotes.push(quote.value.trim());
    saveToLocal('textQuotes', textQuotes);
    quote.value = '';
    renderTextQuotes();
    showToast('Ditambahke!');
});

function renderVideoQuotes() {
    const container = document.getElementById('video-quotes-container');
    container.innerHTML = '';
    videoQuotes.forEach((src) => {
        const box = document.createElement('div');
        box.classList.add('quote-box');
        box.setAttribute('draggable', 'true');
        box.innerHTML = `<video src="${src}" controls></video>`;
        container.appendChild(box);
    });
}


document.getElementById('add-video-quote-btn').addEventListener('click', () => {
    const fileInput = document.getElementById('new-video-file');
    const file = fileInput.files[0];
    if (!file) return showToast('Pilih file video dhisik, goblok!');

    const reader = new FileReader();
    reader.onload = (e) => {
        const base64Video = e.target.result;
        videoQuotes.push(base64Video);
        saveToLocal('videoQuotes', videoQuotes);
        fileInput.value = '';
        renderVideoQuotes();
        showToast('Video ditambahke!');
    };
    reader.readAsDataURL(file);
});


// Drag and drop shared
function setupDragAndDrop(containerId, dataArray, key) {
    const container = document.getElementById(containerId);
    let dragItem = null;

    container.addEventListener('dragstart', (e) => {
        dragItem = e.target;
        dragItem.classList.add('dragging');
    });

    container.addEventListener('dragend', (e) => {
        dragItem.classList.remove('dragging');
        dragItem = null;
    });

    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        const afterElement = getDragAfterElement(container, e.clientY);
        if (afterElement == null) {
            container.appendChild(dragItem);
        } else {
            container.insertBefore(dragItem, afterElement);
        }
    });

    container.addEventListener('drop', (e) => {
        e.preventDefault();
        // Reorder array based on DOM
        const newOrder = Array.from(container.children).map(child => {
            const h3 = child.querySelector('h3');
            return dataArray.find(item => (h3 ? item.question === h3.textContent : item === child.querySelector('p').textContent));
        });
        dataArray.length = 0;
        dataArray.push(...newOrder.filter(Boolean));
        saveToLocal(key, dataArray);
        showToast('Reorder sukses!');
    });
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.question-box:not(.dragging), .quote-box:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}