// Load last 20 selections and display in dashboard table
async function loadSelections() {
  try {
    const res = await fetch('/api/selections');
    const items = await res.json();

    const tbody = document.querySelector('#selectionsTable tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    items.forEach(item => {
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      tdName.textContent = item.studentName || 'Anonymous';

      const tdCourses = document.createElement('td');
      tdCourses.textContent = (item.selectedCourses || []).join(', ');

      const tdTime = document.createElement('td');
      tdTime.textContent = new Date(item.createdAt).toLocaleString();

      tr.appendChild(tdName);
      tr.appendChild(tdCourses);
      tr.appendChild(tdTime);
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error loading selections:', err);
  }
}

// Save selection when button is clicked
async function saveSelection() {
  try {
    // For now, just use a fixed name; you can replace with logged-in user's name
    const studentName = 'Student';

    // Hard-code courses for demo (same as list on page)
    const selectedCourses = [
      'Cloud Computing',
      'Data Mining',
      'NLP',
      'AI',
      'Computer Networks'
    ];

    const res = await fetch('/api/save-selection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentName, selectedCourses }),
    });

    const data = await res.json();
    if (data.ok) {
      alert('Saved!');
      loadSelections(); // refresh table
    } else {
      alert('Error saving selection');
    }
  } catch (err) {
    console.error('Error saving selection:', err);
    alert('Error saving selection');
  }
}

// When page loads, fill the table
document.addEventListener('DOMContentLoaded', loadSelections);
