const API_URL = '/api/';
let currentUser = null;
let authCredentials = null;

function authFetch(url, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (authCredentials) {
    headers['Authorization'] = 'Basic ' + btoa(authCredentials.username + ':' + authCredentials.password);
  }
  return fetch(url, { ...options, headers });
}

function showMessage(msg, type) {
  let div = document.getElementById('login-error');
  if (!div) {
    div = document.createElement('div');
    div.id = 'login-error';
    div.className = 'error-notification';
    const loginSection = document.getElementById('login-section');
    if (loginSection) loginSection.prepend(div);
  }
  div.textContent = msg;
  div.classList.add('show');
  div.style.backgroundColor = type === 'success' ? '#2a9d8f' : '#e63946';
  setTimeout(() => {
    div.classList.remove('show');
  }, 3000);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

function loadMedicines() {
  fetch(API_URL + 'medicines/')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('drugs-container');
      if (!container) return;
      
      let html = '<h2>💊 Available Medicines</h2><div class="drugs-grid">';
      
      for (let i = 0; i < data.length; i++) {
        const drug = data[i];
        const isOutOfStock = drug.quantity_in_stock === 0;
        const isAdmin = currentUser && currentUser.role === 'admin';
        
        html += `
          <div class="drug-card">
            <h3>${escapeHtml(drug.medicine_name)}</h3>
            <p>Category: ${escapeHtml(drug.category || 'General')}</p>
            <div class="price">$${parseFloat(drug.price).toFixed(2)}</div>
            <div class="stock ${isOutOfStock ? 'out-of-stock' : ''}">
              ${!isOutOfStock ? '✅ In stock: ' + drug.quantity_in_stock + ' units' : '❌ Out of stock'}
            </div>
            <button class="buy-btn" data-name="${escapeHtml(drug.medicine_name)}" ${isOutOfStock ? 'disabled' : ''}>
              💊 Buy
            </button>
            ${isOutOfStock ? `
              <button class="request-btn" data-name="${escapeHtml(drug.medicine_name)}">
                📝 Add to Demand
              </button>
            ` : ''}
            ${isAdmin ? `
              <button class="edit-btn" data-id="${drug.medicine_id}" data-name="${escapeHtml(drug.medicine_name)}" data-price="${drug.price}" data-stock="${drug.quantity_in_stock}">
                ✏️ Edit
              </button>
              <button class="delete-btn" data-id="${drug.medicine_id}">
                🗑️ Delete
              </button>
            ` : ''}
          </div>
        `;
      }
      
      html += '</div>';
      container.innerHTML = html;
      
      const buyBtns = document.querySelectorAll('.buy-btn');
      console.log('Знайдено кнопок Buy:', buyBtns.length);
      
      for (let i = 0; i < buyBtns.length; i++) {
        const btn = buyBtns[i];
        if (!btn.disabled) {
          btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const name = this.getAttribute('data-name') || 'Medicine';
            alert('✅ Ви купили: ' + name + '! Дякуємо за покупку!');
            showMessage('✅ Purchased: ' + name + '! Thank you!', 'success');
          });
        }
      }
      
      const requestBtns = document.querySelectorAll('.request-btn');
      for (let i = 0; i < requestBtns.length; i++) {
        requestBtns[i].addEventListener('click', function(e) {
          e.preventDefault();
          const name = this.dataset.name;
          saveDemand(name);
        });
      }
      
      const editBtns = document.querySelectorAll('.edit-btn');
      for (let i = 0; i < editBtns.length; i++) {
        editBtns[i].addEventListener('click', function(e) {
          e.preventDefault();
          const id = this.dataset.id;
          const name = this.dataset.name;
          const price = this.dataset.price;
          const stock = this.dataset.stock;
          openEditModal(id, name, price, stock);
        });
      }
      
      const deleteBtns = document.querySelectorAll('.delete-btn');
      for (let i = 0; i < deleteBtns.length; i++) {
        deleteBtns[i].addEventListener('click', function(e) {
          e.preventDefault();
          const id = this.dataset.id;
          if (confirm('Delete this medicine?')) {
            deleteDrug(id);
          }
        });
      }
    })
    .catch(err => {
      console.error('Error:', err);
      showMessage('Error loading medicines', 'error');
    });
}

function saveDemand(drugName) {
  const demands = JSON.parse(localStorage.getItem('demands') || '[]');
  demands.push({
    id: Date.now(),
    name: drugName,
    date: new Date().toLocaleString()
  });
  localStorage.setItem('demands', JSON.stringify(demands));
  showMessage('📝 "' + drugName + '" added to demand list!', 'success');
}

function loadDemands() {
  const demands = JSON.parse(localStorage.getItem('demands') || '[]');
  const container = document.getElementById('demands-container');
  const drugsContainer = document.getElementById('drugs-container');
  const usersContainer = document.getElementById('users-container');
  
  drugsContainer.style.display = 'none';
  usersContainer.style.display = 'none';
  container.style.display = 'block';
  
  if (demands.length === 0) {
    container.innerHTML = '<h2>📋 Demand Requests</h2><div class="error-notification show">No demands yet.</div>';
    return;
  }
  
  let html = '<h2>📋 Demand Requests</h2><div class="demand-list"><ul>';
  for (let i = demands.length - 1; i >= 0; i--) {
    html += `<li><strong>💊 ${escapeHtml(demands[i].name)}</strong><br>Requested on: ${escapeHtml(demands[i].date)}</li>`;
  }
  html += '</ul></div>';
  container.innerHTML = html;
}

function loadCustomers() {
  fetch(API_URL + 'customers/')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('users-container');
      const drugsContainer = document.getElementById('drugs-container');
      const demandsContainer = document.getElementById('demands-container');
      
      drugsContainer.style.display = 'none';
      demandsContainer.style.display = 'none';
      container.style.display = 'block';
      
      if (!data || data.length === 0) {
        container.innerHTML = '<h2>👥 Customers</h2><div class="error-notification show">No customers yet.</div>';
        return;
      }
      
      let html = '<h2>👥 Customers</h2><div class="drugs-grid">';
      for (let i = 0; i < data.length; i++) {
        html += `
          <div class="drug-card">
            <h3>${escapeHtml(data[i].name || 'No name')}</h3>
            <p>📧 ${escapeHtml(data[i].email || 'No email')}</p>
            <p>📞 ${escapeHtml(data[i].phone || 'No phone')}</p>
          </div>
        `;
      }
      html += '</div>';
      container.innerHTML = html;
    });
}

function openEditModal(id, name, price, stock) {
  document.getElementById('edit-id').value = id;
  document.getElementById('edit-name').value = name;
  document.getElementById('edit-price').value = price;
  document.getElementById('edit-stock').value = stock;
  document.getElementById('edit-modal').classList.add('show');
}

function deleteDrug(id) {
  authFetch(API_URL + 'medicines/' + id + '/', { method: 'DELETE' })
    .then(() => {
      showMessage('Drug deleted!', 'success');
      loadMedicines();
    });
}

function addDrug() {
  const name = document.getElementById('drug-name').value;
  const price = document.getElementById('drug-price').value;
  const stock = document.getElementById('drug-stock').value;
  const category = document.getElementById('drug-category').value;
  
  if (!name || !price || !stock) {
    showMessage('Fill all fields', 'error');
    return;
  }
  
  authFetch(API_URL + 'medicines/', {
    method: 'POST',
    body: JSON.stringify({
      medicine_name: name,
      price: parseFloat(price),
      quantity_in_stock: parseInt(stock),
      category: category
    })
  })
  .then(res => res.json())
  .then(() => {
    showMessage('Drug added!', 'success');
    document.getElementById('drug-name').value = '';
    document.getElementById('drug-price').value = '';
    document.getElementById('drug-stock').value = '';
    loadMedicines();
  });
}

function saveEdit() {
  const id = document.getElementById('edit-id').value;
  const name = document.getElementById('edit-name').value;
  const price = document.getElementById('edit-price').value;
  const stock = document.getElementById('edit-stock').value;
  
  authFetch(API_URL + 'medicines/' + id + '/', {
    method: 'PATCH',
    body: JSON.stringify({
      medicine_name: name,
      price: parseFloat(price),
      quantity_in_stock: parseInt(stock)
    })
  })
  .then(() => {
    showMessage('Drug updated!', 'success');
    document.getElementById('edit-modal').classList.remove('show');
    loadMedicines();
  });
}

document.addEventListener('DOMContentLoaded', function() {
  
  document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === 'admin' && password === 'admin123') {
      currentUser = { username, role: 'admin' };
      authCredentials = { username, password };
      document.getElementById('login-section').style.display = 'none';
      document.getElementById('pharmacist-panel').style.display = 'block';
      showMessage('Welcome Admin!', 'success');
      loadMedicines();
    } 
    else if (username === 'user' && password === 'user123') {
      currentUser = { username, role: 'user' };
      authCredentials = { username, password };
      document.getElementById('login-section').style.display = 'none';
      document.getElementById('pharmacist-panel').style.display = 'none';
      showMessage('Welcome User!', 'success');
      loadMedicines();
    }
    else {
      showMessage('Invalid credentials. Use admin/admin123 or user/user123', 'error');
    }
  });
  
  document.getElementById('nav-medicines').addEventListener('click', function(e) {
    e.preventDefault();
    document.getElementById('users-container').style.display = 'none';
    document.getElementById('demands-container').style.display = 'none';
    document.getElementById('drugs-container').style.display = 'block';
    loadMedicines();
  });
  
  document.getElementById('nav-users').addEventListener('click', function(e) {
    e.preventDefault();
    loadCustomers();
  });
  
  document.getElementById('nav-demands').addEventListener('click', function(e) {
    e.preventDefault();
    loadDemands();
  });
  
  document.getElementById('nav-logout').addEventListener('click', function(e) {
    e.preventDefault();
    currentUser = null;
    authCredentials = null;
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('pharmacist-panel').style.display = 'none';
    document.getElementById('drugs-container').innerHTML = '';
    document.getElementById('users-container').style.display = 'none';
    document.getElementById('demands-container').style.display = 'none';
    showMessage('Logged out', 'success');
  });
  
  document.getElementById('add-drug-btn').addEventListener('click', addDrug);
  
  document.getElementById('save-edit-btn').addEventListener('click', saveEdit);
  document.getElementById('cancel-edit-btn').addEventListener('click', function() {
    document.getElementById('edit-modal').classList.remove('show');
  });
});