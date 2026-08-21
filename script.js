// Безопасная инициализация Telegram SDK
const tg = window.Telegram?.WebApp;
if (tg && tg.expand) {
    tg.expand();
}

// === СОСТОЯНИЕ (State) ===
let selectedServices = [];
let selectedDate = '';
let selectedTime = '';

// === ШАГ 1: ВЫБОР УСЛУГ ===
function toggleService(buttonElement) {
    const card = buttonElement.closest('.service-card');
    const serviceId = card.getAttribute('data-id');
    const servicePrice = Number(card.getAttribute('data-price'));
    const serviceTitle = card.querySelector('h3').innerText;

    const isSelected = card.classList.toggle('selected');

    if (isSelected) {
        buttonElement.innerText = 'Cancel';
        selectedServices.push({ id: serviceId, title: serviceTitle, price: servicePrice });
    } else {
        buttonElement.innerText = 'Select';
        selectedServices = selectedServices.filter(item => item.id !== serviceId);
    }

    updateTotal();
}

function updateTotal() {
    const totalSum = selectedServices.reduce((sum, item) => sum + item.price, 0);
    document.getElementById('total-price').innerText = `$${totalSum}`;

    const nextBtn = document.getElementById('next-btn');
    nextBtn.disabled = selectedServices.length === 0;
}

// === НАВИГАЦИЯ ЭКРАНОВ ===
function goToStep2() {
    document.getElementById('step-1').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
}

function goToStep1() {
    document.getElementById('step-2').classList.add('hidden');
    document.getElementById('step-1').classList.remove('hidden');
}

// === ШАГ 2: ДАТА, ВРЕМЯ И ПОЛЯ ===
function selectTime(buttonElement) {
    document.querySelectorAll('.time-chip').forEach(btn => btn.classList.remove('selected'));
    buttonElement.classList.add('selected');
    selectedTime = buttonElement.innerText;

    validateStep2();
}

// Безопасное прослушивание ввода
document.addEventListener('DOMContentLoaded', () => {
    const dateEl = document.getElementById('appointment-date');
    const nameEl = document.getElementById('patient-name');
    const phoneEl = document.getElementById('patient-phone');

    if (dateEl) {
        dateEl.addEventListener('change', (e) => {
            selectedDate = e.target.value;
            validateStep2();
        });
    }

    if (nameEl) nameEl.addEventListener('input', validateStep2);
    if (phoneEl) phoneEl.addEventListener('input', validateStep2);
});

function validateStep2() {
    const name = document.getElementById('patient-name')?.value.trim();
    const phone = document.getElementById('patient-phone')?.value.trim();
    const submitBtn = document.getElementById('submit-btn');

    if (selectedDate && selectedTime && name && phone) {
        submitBtn.disabled = false;
    } else {
        submitBtn.disabled = true;
    }
}


// === ФИНАЛЬНАЯ ОТПРАВКА ===
function submitBooking() {
    const name = document.getElementById('patient-name').value;
    const phone = document.getElementById('patient-phone').value;
    const totalSum = selectedServices.reduce((sum, item) => sum + item.price, 0);

    // Отправляем данные на наш бэкенд
    fetch('https://dental-backend-wqm7.onrender.com/api/booking', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
       body: JSON.stringify({
            name: name,
            phone: phone,
            service: selectedServices.map(s => s.name || s.title || 'Service').join(', ') || 'Consultation',
            date: selectedDate,
            time: selectedTime,
            price: totalSum
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('🚀 Your appointment request has been sent successfully!');
        } else {
            alert('Error sending appointment request');
        }
    })
    .catch(err => {
        console.error('Error:', err);
        alert('Unable to connect to the server');
    });
}
