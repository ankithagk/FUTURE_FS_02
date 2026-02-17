// API Configuration
const API_URL = 'http://localhost:5000/api';

// State Management
let currentUser = null;
let token = localStorage.getItem('token') || null;
let leads = [];
let currentLead = null;

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  setupEventListeners();
});

// Initialize application
function initializeApp() {
  if (token) {
    verifyToken();
  } else {
    showPage('login');
  }
}

// Set up all event listeners
function setupEventListeners() {
  // Navigation
  document.getElementById('homeLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('leads');
    loadLeads();
  });

  document.getElementById('logoutBtn')?.addEventListener('click', logout);

  // Login form
  document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
  document.getElementById('toggleRegister')?.addEventListener('click', toggleRegisterMode);
  document.getElementById('toggleLoginMode')?.addEventListener('click', toggleLoginMode);

  // Leads page
  document.getElementById('createLeadBtn')?.addEventListener('click', openCreateLeadModal);
  document.getElementById('searchLeads')?.addEventListener('input', handleSearch);
  document.getElementById('filterStatus')?.addEventListener('change', handleFilter);
  document.getElementById('filterSource')?.addEventListener('change', handleFilter);

  // Lead modals
  document.getElementById('leadFormModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'leadFormModal') closeModal('leadFormModal');
  });

  document.getElementById('leadDetailModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'leadDetailModal') closeModal('leadDetailModal');
  });

  document.getElementById('noteFormModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'noteFormModal') closeModal('noteFormModal');
  });

  document.getElementById('followupFormModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'followupFormModal') closeModal('followupFormModal');
  });

  // Close modal buttons
  document.querySelectorAll('.modal-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').classList.remove('show');
    });
  });

  // Forms
  document.getElementById('leadForm')?.addEventListener('submit', handleCreateLead);
  document.getElementById('noteForm')?.addEventListener('submit', handleAddNote);
  document.getElementById('followupForm')?.addEventListener('submit', handleAddFollowup);
}

// ==================== Authentication ====================

async function handleLogin(e) {
  e.preventDefault();
  
  const isRegister = document.getElementById('loginForm').classList.contains('register-mode');
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const name = document.getElementById('name')?.value;

  if (!email || !password || (isRegister && !name)) {
    showAlert('All fields are required', 'danger');
    return;
  }

  try {
    const endpoint = isRegister ? '/register' : '/login';
    const payload = isRegister 
      ? { name, email, password } 
      : { email, password };

    const response = await fetch(`${API_URL}/auth${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.success) {
      token = data.token;
      currentUser = data.user;
      localStorage.setItem('token', token);
      showAlert(isRegister ? 'Registration successful!' : 'Login successful!', 'success');
      setTimeout(() => {
        showPage('leads');
        loadLeads();
      }, 1000);
    } else {
      showAlert(data.message || 'Authentication failed', 'danger');
    }
  } catch (error) {
    console.error('Auth error:', error);
    showAlert('Server error. Please try again.', 'danger');
  }
}

function toggleRegisterMode(e) {
  e.preventDefault();
  document.getElementById('loginForm').classList.add('register-mode');
  document.getElementById('nameGroup').classList.remove('hidden');
  document.getElementById('toggleRegister').classList.add('hidden');
  document.getElementById('toggleLoginMode').classList.remove('hidden');
  document.getElementById('loginHeader').textContent = 'Create Account';
  document.getElementById('submitBtn').textContent = 'Register';
}

function toggleLoginMode(e) {
  e.preventDefault();
  document.getElementById('loginForm').classList.remove('register-mode');
  document.getElementById('nameGroup').classList.add('hidden');
  document.getElementById('toggleRegister').classList.remove('hidden');
  document.getElementById('toggleLoginMode').classList.add('hidden');
  document.getElementById('loginHeader').textContent = 'Admin Login';
  document.getElementById('submitBtn').textContent = 'Login';
}

async function verifyToken() {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      currentUser = data.user;
      showPage('leads');
      loadLeads();
    } else {
      logout();
    }
  } catch (error) {
    console.error('Token verify error:', error);
    logout();
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  showPage('login');
  resetLoginForm();
}

// ==================== Leads Management ====================

async function loadLeads() {
  try {
    const response = await fetch(`${API_URL}/leads`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      leads = data.leads;
      renderLeads(leads);
    } else if (response.status === 401) {
      logout();
    }
  } catch (error) {
    console.error('Load leads error:', error);
    showAlert('Failed to load leads', 'danger');
  }
}

function renderLeads(leadsToRender) {
  const leadsTable = document.getElementById('leadsTable');
  
  if (!leadsToRender || leadsToRender.length === 0) {
    leadsTable.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted" style="padding: 2rem;">
          No leads found
        </td>
      </tr>
    `;
    return;
  }

  leadsTable.innerHTML = leadsToRender.map(lead => `
    <tr>
      <td><strong>${lead.name}</strong></td>
      <td>${lead.email}</td>
      <td>${lead.phone}</td>
      <td>${lead.source}</td>
      <td><span class="badge badge-${lead.status}">${lead.status}</span></td>
      <td>
        <button class="btn btn-sm btn-primary" onclick="viewLeadDetail('${lead._id}')">View</button>
        <button class="btn btn-sm btn-danger" onclick="deleteLead('${lead._id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function handleSearch(e) {
  const query = e.target.value.toLowerCase();
  const filtered = leads.filter(lead =>
    lead.name.toLowerCase().includes(query) ||
    lead.email.toLowerCase().includes(query) ||
    lead.phone.includes(query)
  );
  renderLeads(filtered);
}

function handleFilter() {
  const status = document.getElementById('filterStatus').value;
  const source = document.getElementById('filterSource').value;

  let filtered = leads;

  if (status) {
    filtered = filtered.filter(lead => lead.status === status);
  }

  if (source) {
    filtered = filtered.filter(lead => lead.source === source);
  }

  renderLeads(filtered);
}

async function handleCreateLead(e) {
  e.preventDefault();

  const leadData = {
    name: document.getElementById('leadName').value,
    email: document.getElementById('leadEmail').value,
    phone: document.getElementById('leadPhone').value,
    source: document.getElementById('leadSource').value,
    company: document.getElementById('leadCompany').value,
    budget: document.getElementById('leadBudget').value,
    message: document.getElementById('leadMessage').value
  };

  try {
    const response = await fetch(`${API_URL}/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(leadData)
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Lead created successfully!', 'success');
      closeModal('leadFormModal');
      document.getElementById('leadForm').reset();
      loadLeads();
    } else {
      showAlert(data.message || 'Failed to create lead', 'danger');
    }
  } catch (error) {
    console.error('Create lead error:', error);
    showAlert('Server error. Please try again.', 'danger');
  }
}

async function viewLeadDetail(leadId) {
  try {
    const response = await fetch(`${API_URL}/leads/${leadId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      currentLead = data.lead;
      renderLeadDetail(currentLead);
      openModal('leadDetailModal');
    }
  } catch (error) {
    console.error('View lead error:', error);
    showAlert('Failed to load lead details', 'danger');
  }
}

function renderLeadDetail(lead) {
  const detail = document.getElementById('leadDetail');
  const notesHtml = lead.notes.length > 0 
    ? lead.notes.map(note => `
        <div class="list-group-item" style="flex-direction: column; align-items: flex-start;">
          <strong>${note.author?.name || 'Unknown'}</strong>
          <p style="margin: 0.5rem 0; color: #6b7280;">${note.content}</p>
          <small style="color: #9ca3af;">${new Date(note.createdAt).toLocaleDateString()}</small>
        </div>
      `).join('')
    : '<p class="text-muted">No notes yet</p>';

  const followupsHtml = lead.followUps.length > 0
    ? lead.followUps.map(followup => `
        <div class="list-group-item" style="flex-direction: column; align-items: flex-start;">
          <strong>${followup.description}</strong>
          <p style="margin: 0.5rem 0; color: #6b7280;">
            Scheduled: ${new Date(followup.date).toLocaleDateString()}
            <span class="badge" style="margin-left: 1rem; ${followup.completed ? 'background-color: #dcfce7; color: #166534;' : 'background-color: #fef3c7; color: #92400e;'}">
              ${followup.completed ? 'Completed' : 'Pending'}
            </span>
          </p>
        </div>
      `).join('')
    : '<p class="text-muted">No follow-ups scheduled</p>';

  detail.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
      <div>
        <h3>Lead Information</h3>
        <ul class="list-group" style="margin-top: 1rem;">
          <li class="list-group-item">
            <strong>Name:</strong> ${lead.name}
          </li>
          <li class="list-group-item">
            <strong>Email:</strong> ${lead.email}
          </li>
          <li class="list-group-item">
            <strong>Phone:</strong> ${lead.phone}
          </li>
          <li class="list-group-item">
            <strong>Company:</strong> ${lead.company || 'N/A'}
          </li>
          <li class="list-group-item">
            <strong>Source:</strong> ${lead.source}
          </li>
          <li class="list-group-item">
            <strong>Status:</strong> <span class="badge badge-${lead.status}">${lead.status}</span>
          </li>
          <li class="list-group-item">
            <strong>Budget:</strong> $${lead.budget || '0.00'}
          </li>
        </ul>
        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
          <select id="statusSelect" class="form-control" style="flex: 1; padding: 0.5rem;">
            <option value="">Update Status...</option>
            <option value="contacted" ${lead.status === 'contacted' ? 'selected' : ''}>Contacted</option>
            <option value="in-progress" ${lead.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
            <option value="converted" ${lead.status === 'converted' ? 'selected' : ''}>Converted</option>
            <option value="lost" ${lead.status === 'lost' ? 'selected' : ''}>Lost</option>
          </select>
          <button class="btn btn-primary btn-sm" onclick="updateLeadStatus()">Update</button>
        </div>
      </div>
      <div>
        <p style="margin: 0; color: #6b7280; word-break: break-word;">${lead.message || 'No message'}</p>
      </div>
    </div>

    <h3>Notes</h3>
    <div class="list-group" style="margin-bottom: 1rem;">
      ${notesHtml}
    </div>
    <button class="btn btn-secondary btn-sm" onclick="openAddNoteModal()">Add Note</button>

    <h3 style="margin-top: 2rem;">Follow-ups</h3>
    <div class="list-group" style="margin-bottom: 1rem;">
      ${followupsHtml}
    </div>
    <button class="btn btn-secondary btn-sm" onclick="openAddFollowupModal()">Add Follow-up</button>
  `;
}

async function updateLeadStatus() {
  const status = document.getElementById('statusSelect').value;
  
  if (!status) {
    showAlert('Please select a status', 'danger');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/leads/${currentLead._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await response.json();

    if (data.success) {
      currentLead = data.lead;
      renderLeadDetail(currentLead);
      showAlert('Status updated successfully!', 'success');
      loadLeads();
    }
  } catch (error) {
    console.error('Update status error:', error);
    showAlert('Failed to update status', 'danger');
  }
}

async function deleteLead(leadId) {
  if (!confirm('Are you sure you want to delete this lead?')) return;

  try {
    const response = await fetch(`${API_URL}/leads/${leadId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Lead deleted successfully!', 'success');
      loadLeads();
    }
  } catch (error) {
    console.error('Delete lead error:', error);
    showAlert('Failed to delete lead', 'danger');
  }
}

async function handleAddNote(e) {
  e.preventDefault();

  const content = document.getElementById('noteContent').value;

  try {
    const response = await fetch(`${API_URL}/leads/${currentLead._id}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ content })
    });

    const data = await response.json();

    if (data.success) {
      currentLead = data.lead;
      renderLeadDetail(currentLead);
      closeModal('noteFormModal');
      document.getElementById('noteForm').reset();
      showAlert('Note added successfully!', 'success');
    }
  } catch (error) {
    console.error('Add note error:', error);
    showAlert('Failed to add note', 'danger');
  }
}

async function handleAddFollowup(e) {
  e.preventDefault();

  const date = document.getElementById('followupDate').value;
  const description = document.getElementById('followupDescription').value;

  try {
    const response = await fetch(`${API_URL}/leads/${currentLead._id}/followups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ date, description })
    });

    const data = await response.json();

    if (data.success) {
      currentLead = data.lead;
      renderLeadDetail(currentLead);
      closeModal('followupFormModal');
      document.getElementById('followupForm').reset();
      showAlert('Follow-up added successfully!', 'success');
    }
  } catch (error) {
    console.error('Add followup error:', error);
    showAlert('Failed to add follow-up', 'danger');
  }
}

// ==================== UI Helpers ====================

function showPage(pageName) {
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  document.getElementById(`${pageName}Page`).classList.add('active');
  
  if (pageName === 'leads') {
    document.getElementById('navbar').style.display = 'flex';
  } else {
    document.getElementById('navbar').style.display = 'none';
  }
}

function openModal(modalId) {
  document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('show');
}

function openCreateLeadModal() {
  document.getElementById('leadForm').reset();
  openModal('leadFormModal');
}

function openAddNoteModal() {
  openModal('noteFormModal');
}

function openAddFollowupModal() {
  openModal('followupFormModal');
}

function showAlert(message, type) {
  const alert = document.getElementById('alert');
  alert.textContent = message;
  alert.className = `alert alert-${type} show`;
  setTimeout(() => {
    alert.classList.remove('show');
  }, 3000);
}

function resetLoginForm() {
  document.getElementById('loginForm').reset();
  document.getElementById('loginForm').classList.remove('register-mode');
  document.getElementById('nameGroup').classList.add('hidden');
  document.getElementById('toggleRegister').classList.remove('hidden');
  document.getElementById('toggleLoginMode').classList.add('hidden');
  document.getElementById('loginHeader').textContent = 'Admin Login';
  document.getElementById('submitBtn').textContent = 'Login';
}
