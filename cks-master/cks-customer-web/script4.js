const API_URL = 'http://localhost:8000/api/bookings';

document.addEventListener('DOMContentLoaded', () => {
    initializeCreatePage();
    setupDateDefaults();
    setupTimeSlots();
    setupServiceSelection();
});

/* ===============================
   FORM SUBMISSION
================================ */
function initializeCreatePage() {
    const form = document.getElementById('bookingForm');
    if (!form) return;

    form.addEventListener('submit', handleFormSubmit);
}

function handleFormSubmit(e) {
    e.preventDefault();

    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = 'Saving...';
    submitButton.disabled = true;

    const clientName = document.getElementById('name').value.trim();
    const primaryPhone = document.getElementById('phone').value.trim();
    const secondaryPhone = document.getElementById('sec-phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value; // HH:mm
    const notes = document.getElementById('notes').value.trim();

    const serviceType = document.querySelector(
        'input[name="service"]:checked'
    )?.value;

    if (!clientName || !primaryPhone || !serviceType || !date || !time) {
        alert('Please fill all required fields');
        resetButton(submitButton, originalText);
        return;
    }
    const scheduleTime = toUTCDateTime(date, time);

    const data = {
        clientName,
        scheduleTime,
        serviceType,
        primaryPhone,
        secondaryPhone: secondaryPhone || null,
        email: email || null,
        notes: notes || null
    };

    fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => {
                    throw new Error(err.message || 'Booking failed');
                });
            }
            return res.json();
        })
        .then(() => {
            alert('✅ Booking created successfully');
            e.target.reset();
            clearSelectedUI();
        })
        .catch(err => {
            console.error(err);
            alert(`❌ Error: ${err.message}`);
        })
        .finally(() => {
            resetButton(submitButton, originalText);
        });
}

function resetButton(btn, text) {
    btn.innerHTML = text;
    btn.disabled = false;
}

function toUTCDateTime(date, time) {
    // Create local datetime
    const localDateTime = new Date(`${date}T${time}:00`);

    // Convert to UTC ISO string
    const utcString = localDateTime.toISOString();

    // Convert ISO → MySQL DATETIME (YYYY-MM-DD HH:mm:ss)
    return utcString.slice(0, 19).replace('T', ' ');
}

/* ===============================
   DATE DEFAULTS
================================ */
function setupDateDefaults() {
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.value = tomorrow.toISOString().split('T')[0];
}

/* ===============================
   TIME SLOT HANDLING
================================ */
function setupTimeSlots() {
    const timeSlots = document.querySelectorAll('.time-slot');
    const timeInput = document.getElementById('time');

    timeSlots.forEach(slot => {
        slot.addEventListener('click', () => {
            timeSlots.forEach(s => s.classList.remove('selected'));
            slot.classList.add('selected');

            timeInput.value = convertTo24Hour(slot.textContent.trim());
        });
    });
}

function convertTo24Hour(time) {
    const [t, modifier] = time.split(' ');
    let [hours, minutes] = t.split(':');

    if (modifier === 'PM' && hours !== '12') hours = parseInt(hours) + 12;
    if (modifier === 'AM' && hours === '12') hours = '00';

    return `${hours.toString().padStart(2, '0')}:${minutes}`;
}

/* ===============================
   SERVICE SELECTION
================================ */
function setupServiceSelection() {
    const serviceOptions = document.querySelectorAll('.service-option');

    serviceOptions.forEach(option => {
        const radio = option.querySelector('input[type="radio"]');

        option.addEventListener('click', () => {
            serviceOptions.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            radio.checked = true;
        });
    });
}

/* ===============================
   UI RESET
================================ */
function clearSelectedUI() {
    document.querySelectorAll('.selected')
        .forEach(el => el.classList.remove('selected'));
}

