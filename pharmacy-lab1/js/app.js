// Pharmacy SPA - Lab 2 з вашим Django бекендом
const API_BASE = 'http://127.0.0.1:8000/api';

const ENDPOINTS = {
  medicines: `${API_BASE}/medicines/`,
  customers: `${API_BASE}/customers/`,
  report: `${API_BASE}/report/`,
};

async function fetchData(url, endpointName) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log(`✅ ${endpointName} loaded:`, Array.isArray(data) ? data.length : 'report');
    return data;
  } catch (error) {
    console.error(`❌ Error fetching ${endpointName}:`, error.message);
    showError(`Failed to load ${endpointName}`);
    return null;
  }
}

function showError(message) {
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = `<div class="error-notification show">⚠️ ${message}</div>`;
  }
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

function renderMedicines(data) {
  if (!data || data.length === 0) {
    return '<div class="error-notification show">No medicines found in database. Please add some.</div>';
  }
  return `
    <h2>💊 Medicines List</h2>
    <div class="drugs-grid">
      ${data.map((item) => `
        <div class="drug-card">
          <h3>${escapeHtml(item.medicine_name || 'Unknown')}</h3>
          <p>Category: ${escapeHtml(item.category || 'No category')}</p>
          <div class="price">$${parseFloat(item.price || 0).toFixed(2)}</div>
          <div class="stock ${(item.quantity_in_stock || 0) === 0 ? 'out-of-stock' : ''}">
            ${(item.quantity_in_stock || 0) > 0 ? `✅ In stock: ${item.quantity_in_stock} units` : '❌ Out of stock'}
          </div>
          <button class="buy-btn" data-id="${item.medicine_id}">💊 Buy</button>
        </div>
      `).join('')}
    </div>
  `;
}

function renderCustomers(data) {
  if (!data || data.length === 0) {
    return '<div class="error-notification show">No customers found</div>';
  }
  return `
    <h2>👥 Customers</h2>
    <div class="drugs-grid">
      ${data.slice(0, 6).map((user) => `
        <div class="drug-card">
          <h3>${escapeHtml(user.customer_name || user.name || 'Unknown')}</h3>
          <p>📞 ${escapeHtml(user.phone || 'No phone')}</p>
          <p>📧 ${escapeHtml(user.email || 'No email')}</p>
          <span class="role-badge regular">Regular User</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderReport(data) {
  if (!data) {
    return '<div class="error-notification show">No report data</div>';
  }
  return `
    <h2>📊 Pharmacy Report</h2>
    <div class="pharmacist-panel">
      <h3>Summary</h3>
      <p>📦 Total Medicines: ${data.summary?.total_medicines || 0}</p>
      <p>👥 Total Customers: ${data.summary?.total_customers || 0}</p>
      <p>👨‍⚕️ Total Pharmacists: ${data.summary?.total_pharmacists || 0}</p>
      <p>💊 Avg Price: $${parseFloat(data.medicines_summary?.average_price || 0).toFixed(2)}</p>
      <p>📋 Need Prescription: ${data.medicines_summary?.need_prescription || 0}</p>
      <h3>🏆 Top 3 Medicines</h3>
      <ul>
        ${(data.top_3_medicines || []).map(m => `
          <li><strong>${escapeHtml(m.name)}</strong> - $${parseFloat(m.price || 0).toFixed(2)} (stock: ${m.stock || 0})</li>
        `).join('')}
      </ul>
    </div>
  `;
}

async function loadContent(endpoint, renderFn, endpointName) {
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = '<div class="loading">Loading...</div>';
  }
  const data = await fetchData(endpoint, endpointName);
  if (app && data) {
    app.innerHTML = renderFn(data);
  } else if (app && !data) {
    app.innerHTML = '<div class="error-notification show">Failed to load data. Make sure backend is running at http://127.0.0.1:8000</div>';
  }
}

function initNavigation() {
  const navMedicines = document.getElementById('nav-medicines');
  const navDemands = document.getElementById('nav-demands');
  const navUsers = document.getElementById('nav-users');

  if (navMedicines) {
    navMedicines.addEventListener('click', (e) => {
      e.preventDefault();
      loadContent(ENDPOINTS.medicines, renderMedicines, 'medicines');
    });
  }

  if (navDemands) {
    navDemands.addEventListener('click', (e) => {
      e.preventDefault();
      loadContent(ENDPOINTS.report, renderReport, 'report');
    });
  }

  if (navUsers) {
    navUsers.addEventListener('click', (e) => {
      e.preventDefault();
      loadContent(ENDPOINTS.customers, renderCustomers, 'customers');
    });
  }

  loadContent(ENDPOINTS.medicines, renderMedicines, 'medicines');
}

document.addEventListener('DOMContentLoaded', initNavigation);