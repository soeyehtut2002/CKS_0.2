const API_URL = 'http://localhost:8000/api/bookings';

// Global variables for filtering and pagination
let allBookings = [];
let filteredBookings = [];
let currentPage = 1;
const itemsPerPage = 10;

// Check which page we're on
const isCreatePage = window.location.pathname.includes('create.html');
const isIndexPage = window.location.pathname.includes('index.html') || 
                    window.location.pathname === '/' || 
                    window.location.pathname === '/index.html';

// Initialize appropriate page
document.addEventListener('DOMContentLoaded', function() {
    if (isIndexPage) {
        initializeIndexPage();
    } else if (isCreatePage) {
        initializeCreatePage();
    }
});

// Index page initialization
function initializeIndexPage() {
    fetchBookings();
    
    // Setup search and filter event listeners
    const searchInput = document.getElementById('searchInput');
    const dateFilter = document.getElementById('dateFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
    
    if (dateFilter) {
        dateFilter.addEventListener('change', applyFilters);
    }
}

// Create page initialization
function initializeCreatePage() {
    const form = document.getElementById('bookingForm');
    if (!form) return;
    
    // Check if we're in edit mode (URL has ?id= parameter)
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('id');
    
    if (editId) {
        // Load booking for editing
        document.querySelector('h2').textContent = 'Edit Booking';
        fetch(`${API_URL}/${editId}`)
            .then(res => res.json())
            .then(booking => populateForm(booking))
            .catch(error => {
                console.error('Error loading booking:', error);
                alert('Error loading booking. Redirecting to create page.');
                //window.location.href = 'create.html';
            });
    }
    
    form.addEventListener('submit', handleFormSubmit);
}

// Populate form for editing
function populateForm(booking) {
    console.log(booking);
    
    document.getElementById('bookingId').value = booking.data.bookingId;
    document.getElementById('clientName').value = booking.data.clientName;
    document.getElementById('scheduleTime').value = booking.data.scheduleTime.replace(' ', 'T').slice(0, 16);
    document.getElementById('serviceType').value = booking.data.serviceType;
    document.getElementById('primaryPhone').value = booking.data.primaryPhone;
    document.getElementById('secondaryPhone').value = booking.data.secondaryPhone || '';
    document.getElementById('email').value = booking.data.email || '';
    document.getElementById('notes').value = booking.data.notes || '';
}


// Updated fetchBookings function
function fetchBookings(page = 1) {
    const searchTerm = document.getElementById('searchInput')?.value || '';
    const dateFilter = document.getElementById('dateFilter')?.value || '';
    
    let url = `${API_URL}?page=${page}&perPage=${itemsPerPage}`;
    
    if (searchTerm) {
        url += `&search=${encodeURIComponent(searchTerm)}`;
    }
    
    if (dateFilter) {
        url += `&date=${dateFilter}`;
    }
    
    fetch(url)
        .then(res => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        })
        .then(response => {
            if (response.success) {
                allBookings = response.data;
                filteredBookings = [...allBookings];
                
                // Update pagination info
                const totalPages = response.meta.last_page;
                currentPage = response.meta.current_page;
                
                renderTable();
                updatePagination(totalPages);
            } else {
                throw new Error(response.message || 'Failed to fetch bookings');
            }
        })
        .catch(error => {
            console.error('Error fetching bookings:', error);
            document.getElementById('bookingTable').innerHTML = `
                <tr>
                    <td colspan="6" class="error">Error loading bookings: ${error.message}</td>
                </tr>
            `;
        });
}

// Apply search and date filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const dateFilter = document.getElementById('dateFilter')?.value || '';
    
    filteredBookings = allBookings.filter(booking => {
        // Search filter
        const matchesSearch = !searchTerm || 
            booking.clientName.toLowerCase().includes(searchTerm) ||
            booking.serviceType.toLowerCase().includes(searchTerm) ||
            booking.primaryPhone.includes(searchTerm) ||
            (booking.email && booking.email.toLowerCase().includes(searchTerm));
        
        // Date filter
        const matchesDate = !dateFilter || 
            booking.scheduleTime.startsWith(dateFilter);
        
        return matchesSearch && matchesDate;
    });
    
    currentPage = 1;
    renderTable();
}

// Render table with pagination
function renderTable() {
    const table = document.getElementById('bookingTable');
    const noResults = document.getElementById('noResults');
    
    if (!table) return;
    
    if (filteredBookings.length === 0) {
        table.innerHTML = '';
        if (noResults) noResults.style.display = 'block';
        updatePagination();
        return;
    }
    
    if (noResults) noResults.style.display = 'none';
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageBookings = filteredBookings.slice(startIndex, endIndex);
    
    table.innerHTML = pageBookings.map(b => `
        <tr data-id="${b.bookingId}">
            <td class="editable" data-field="clientName">${b.clientName}</td>
            <td class="editable-date" data-field="scheduleTime">${formatDate(b.scheduleTime)}</td>
            <td class="editable" data-field="serviceType">${b.serviceType}</td>
            <td class="editable" data-field="primaryPhone">${b.primaryPhone}</td>
            <td class="editable" data-field="email">${b.email || ''}</td>
            <td>
                <a href="create.html?id=${b.bookingId}" class="action-btn edit">Edit</a>
                <button class="action-btn delete" onclick="deleteBooking(${b.bookingId})">Delete</button>
            </td>
        </tr>
    `).join('');
    
    // Add inline editing functionality
    addInlineEditing();
    updatePagination();
}

// Update pagination function
function updatePagination(totalPages) {
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    }
    
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
        prevBtn.onclick = () => fetchBookings(currentPage - 1);
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages || totalPages === 0;
        nextBtn.onclick = () => fetchBookings(currentPage + 1);
    }
}

// Change page
function changePage(direction) {
    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
    const newPage = currentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        renderTable();
    }
}

// Add inline editing functionality
function addInlineEditing() {
    const editableCells = document.querySelectorAll('.editable, .editable-date');
    
    editableCells.forEach(cell => {
        cell.addEventListener('dblclick', function() {
            const field = this.dataset.field;
            const bookingId = this.closest('tr').dataset.id;
            const currentValue = this.textContent;
            
            if (field === 'scheduleTime') {
                // For date fields, show datetime-local input
                const input = document.createElement('input');
                input.type = 'datetime-local';
                input.value = currentValue ? 
                    new Date(currentValue).toISOString().slice(0, 16) : 
                    new Date().toISOString().slice(0, 16);
                
                this.innerHTML = '';
                this.appendChild(input);
                input.focus();
                
                input.addEventListener('blur', () => saveInlineEdit(bookingId, field, input.value));
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        saveInlineEdit(bookingId, field, input.value);
                        input.blur();
                    }
                });
            } else {
                // For text fields
                const input = document.createElement('input');
                input.type = 'text';
                input.value = currentValue;
                
                this.innerHTML = '';
                this.appendChild(input);
                input.focus();
                
                input.addEventListener('blur', () => saveInlineEdit(bookingId, field, input.value));
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        saveInlineEdit(bookingId, field, input.value);
                        input.blur();
                    }
                });
            }
        });
    });
}

// Updated saveInlineEdit for bulk updates
function saveInlineEdit(bookingId, field, value) {
    // Collect all pending updates (for potential bulk update)
    const updateData = {
        id: bookingId,
        field: field,
        value: field === 'scheduleTime' ? value.replace('T', ' ') : value
    };
    
    fetch(`${API_URL}/${bookingId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ [field]: updateData.value })
    })
    .then(res => res.json())
    .then(response => {
        if (response.success) {
            // Update local data
            const index = allBookings.findIndex(b => b.bookingId == bookingId);
            if (index !== -1) {
                allBookings[index] = { ...allBookings[index], [field]: updateData.value };
                filteredBookings = [...allBookings];
                renderTable();
            }
        } else {
            throw new Error(response.message || 'Update failed');
        }
    })
    .catch(error => {
        console.error('Error updating booking:', error);
        alert('Failed to update booking. Please try again.');
        fetchBookings(currentPage); // Refresh table
    });
}

// Handle form submission for create/edit page
function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('bookingId').value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;
    
    const data = {
        clientName: document.getElementById('clientName').value,
        scheduleTime: document.getElementById('scheduleTime').value.replace('T', ' '),
        serviceType: document.getElementById('serviceType').value,
        primaryPhone: document.getElementById('primaryPhone').value,
        secondaryPhone: document.getElementById('secondaryPhone').value || null,
        email: document.getElementById('email').value || null,
        notes: document.getElementById('notes')?.value || null
    };
    
    fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) throw new Error('Save failed');
        return res.json();
    })
    .then(() => {
        alert(`Booking ${id ? 'updated' : 'created'} successfully!`);
        window.location.href = 'index.html';
    })
    .catch(error => {
        console.error('Error saving booking:', error);
        alert('Error saving booking. Please try again.');
    });
}

// Delete booking
function deleteBooking(id) {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    
    fetch(`${API_URL}/${id}`, { 
        method: 'DELETE',
        headers: {
            'Accept': 'application/json'
        }
    })
    .then(res => {
        if (!res.ok) throw new Error('Delete failed');
        return res.json();
    })
    .then(() => {
        // Remove from local arrays
        allBookings = allBookings.filter(b => b.bookingId != id);
        filteredBookings = filteredBookings.filter(b => b.bookingId != id);
        renderTable();
    })
    .catch(error => {
        console.error('Error deleting booking:', error);
        alert('Failed to delete booking. Please try again.');
    });
}

// Clear filters
function clearFilters() {
    if (document.getElementById('searchInput')) {
        document.getElementById('searchInput').value = '';
    }
    if (document.getElementById('dateFilter')) {
        document.getElementById('dateFilter').value = '';
    }
    applyFilters();
}

// Format date for display
function formatDate(date) {
    if (!date) return '';
    return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}