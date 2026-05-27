document.addEventListener('DOMContentLoaded', () => {
  // State management
  let cards = [];
  let activeFilter = 'all'; // 'all', 'Easy', 'Medium', 'Hard'
  let studyHardMode = false;
  let editingCardId = null;

  // DOM Elements
  const cardsGrid = document.getElementById('cardsGrid');
  const emptyState = document.getElementById('emptyState');
  const cardForm = document.getElementById('cardForm');
  const cardIdInput = document.getElementById('cardId');
  const questionInput = document.getElementById('questionInput');
  const answerInput = document.getElementById('answerInput');
  const formTitle = document.getElementById('formTitle');
  const submitBtn = document.getElementById('submitBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const totalCount = document.getElementById('totalCount');
  const hardCount = document.getElementById('hardCount');
  const studyHardBtn = document.getElementById('studyHardBtn');
  const viewingTitle = document.getElementById('viewingTitle');
  const cardCounter = document.getElementById('cardCounter');
  const toast = document.getElementById('toast');

  // Load all cards from API
  async function fetchCards() {
    try {
      let url = '/api/cards';
      if (studyHardMode) {
        url = '/api/cards/study-hard';
      } else if (activeFilter !== 'all') {
        url = `/api/cards?difficulty=${activeFilter}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch cards');
      }
      cards = await response.json();
      renderCards();
      updateStats();
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  // Render cards in the grid
  function renderCards() {
    cardsGrid.innerHTML = '';
    
    if (cards.length === 0) {
      emptyState.style.display = 'flex';
      cardsGrid.style.display = 'none';
      cardCounter.textContent = '0 cards loaded';
      return;
    }

    emptyState.style.display = 'none';
    cardsGrid.style.display = 'grid';
    cardCounter.textContent = `${cards.length} card${cards.length > 1 ? 's' : ''} loaded`;

    cards.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'flashcard';
      cardEl.dataset.id = card.id;

      const dateStr = new Date(card.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      cardEl.innerHTML = `
        <div class="flashcard-inner">
          <!-- FRONT SIDE -->
          <div class="card-front">
            <div class="card-header">
              <span class="badge ${card.difficulty.toLowerCase()}">${card.difficulty}</span>
              <div class="card-actions">
                <button class="action-btn edit-btn" title="Edit flashcard">✏️</button>
                <button class="action-btn delete-btn" title="Delete flashcard">🗑️</button>
              </div>
            </div>
            <div class="card-body">
              <p class="card-text">${escapeHTML(card.question)}</p>
            </div>
            <div class="card-footer">
              Created ${dateStr} • Tap to view answer
            </div>
          </div>
          
          <!-- BACK SIDE -->
          <div class="card-back">
            <div class="card-header">
              <span class="badge ${card.difficulty.toLowerCase()}">${card.difficulty}</span>
            </div>
            <div class="card-body">
              <p class="card-text">${escapeHTML(card.answer)}</p>
            </div>
            <div class="card-footer">
              Tap to view question
            </div>
          </div>
        </div>
      `;

      // Flip card trigger
      cardEl.addEventListener('click', () => {
        cardEl.classList.toggle('flipped');
      });

      // Edit Button handler
      const editBtn = cardEl.querySelector('.edit-btn');
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid flipping when clicking action button
        startEdit(card);
      });

      // Delete Button handler
      const deleteBtn = cardEl.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid flipping when clicking action button
        deleteCard(card.id);
      });

      cardsGrid.appendChild(cardEl);
    });
  }

  // Update Progress Statistics
  async function updateStats() {
    try {
      const response = await fetch('/api/cards');
      if (!response.ok) return;
      const allCards = await response.json();
      
      totalCount.textContent = allCards.length;
      const hardCards = allCards.filter(c => c.difficulty === 'Hard');
      hardCount.textContent = hardCards.length;
    } catch (e) {
      console.error('Stats loading failed', e);
    }
  }

  // Handle Form Submission (Create or Update)
  cardForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();
    const difficulty = cardForm.querySelector('input[name="difficulty"]:checked')?.value || 'Medium';

    if (!question || !answer) {
      showToast('Fields cannot be empty.', 'error');
      return;
    }

    const payload = { question, answer, difficulty };

    try {
      let response;
      if (editingCardId) {
        // UPDATE
        response = await fetch(`/api/cards/${editingCardId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // CREATE
        response = await fetch('/api/cards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred.');
      }

      showToast(
        editingCardId ? 'Flashcard updated successfully.' : 'Flashcard created successfully.',
        'success'
      );

      resetForm();
      fetchCards();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });

  // Handle Start Edit Mode
  function startEdit(card) {
    editingCardId = card.id;
    cardIdInput.value = card.id;
    questionInput.value = card.question;
    answerInput.value = card.answer;
    
    // Set checked radio button
    const radio = cardForm.querySelector(`input[name="difficulty"][value="${card.difficulty}"]`);
    if (radio) radio.checked = true;

    formTitle.textContent = 'Edit Flashcard';
    submitBtn.textContent = 'Save Changes';
    cancelEditBtn.classList.remove('hidden');
    
    // Scroll form into view for mobile devices
    cardForm.scrollIntoView({ behavior: 'smooth' });
  }

  // Handle Cancel Edit
  cancelEditBtn.addEventListener('click', () => {
    resetForm();
  });

  function resetForm() {
    editingCardId = null;
    cardIdInput.value = '';
    cardForm.reset();
    formTitle.textContent = 'Create New Card';
    submitBtn.textContent = 'Create Card';
    cancelEditBtn.classList.add('hidden');
  }

  // Handle Delete Card
  async function deleteCard(id) {
    if (!confirm('Are you sure you want to delete this card?')) return;

    try {
      const response = await fetch(`/api/cards/${id}`, { method: 'DELETE' });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete flashcard.');
      }

      showToast('Flashcard deleted successfully.', 'success');
      
      // If we are currently editing the deleted card, reset the form
      if (editingCardId === id) {
        resetForm();
      }

      fetchCards();
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  // Difficulty Filter Buttons
  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Deactivate Study Hard Mode when switching normal filters
      if (studyHardMode) {
        studyHardMode = false;
        studyHardBtn.classList.remove('active');
      }

      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      activeFilter = btn.dataset.difficulty;
      viewingTitle.textContent = activeFilter === 'all' 
        ? 'All Flashcards' 
        : `${activeFilter} Flashcards`;
        
      fetchCards();
    });
  });

  // Toggle "Study Hard Cards" Mode
  studyHardBtn.addEventListener('click', () => {
    studyHardMode = !studyHardMode;
    
    if (studyHardMode) {
      studyHardBtn.classList.add('active');
      // Clear active filter button highlights
      filterButtons.forEach(b => b.classList.remove('active'));
      viewingTitle.textContent = 'Study Hard Mode (Hard Cards Only)';
    } else {
      studyHardBtn.classList.remove('active');
      // Reset to "all" filter
      const allFilterBtn = document.querySelector('.filter-btn[data-difficulty="all"]');
      if (allFilterBtn) allFilterBtn.classList.add('active');
      activeFilter = 'all';
      viewingTitle.textContent = 'All Flashcards';
    }

    fetchCards();
  });

  // Display toast alerts
  let toastTimeout;
  function showToast(message, type = 'success') {
    clearTimeout(toastTimeout);
    
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');

    toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 4000);
  }

  // Helper function to escape HTML output
  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Initial Fetch
  fetchCards();
});
