document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initCalendar();
  initBookingSystem();
  initTracker();
  initChatbot();
  initScrollReveal();
  initActiveNavLinks();
});

function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('show-mobile');
    const icon = menuBtn.querySelector('i');
    if (icon) {
      if (navLinks.classList.contains('show-mobile')) {
        icon.className = 'fa-solid fa-xmark';
      } else {
        icon.className = 'fa-solid fa-bars';
      }
    }
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('show-mobile');
      const icon = menuBtn.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-bars';
    });
  });
}

/* ==========================================
   1. Theme Management (Light/Dark Mode)
   ========================================== */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  // Check saved theme or system default
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('vance-theme');
  } catch (e) {}
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    try {
      localStorage.setItem('vance-theme', isDark ? 'dark' : 'light');
    } catch (e) {}
  });
}

/* ==========================================
   2. Calendar Widget Logic
   ========================================== */
let selectedDate = null;
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function initCalendar() {
  renderCalendar();

  const prevBtn = document.getElementById('prev-month');
  const nextBtn = document.getElementById('next-month');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      renderCalendar();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentMonth++;
      if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
      }
      renderCalendar();
    });
  }
}

function renderCalendar() {
  const monthLabel = document.getElementById('month-year-label');
  const calendarGrid = document.getElementById('calendar-days');
  if (!monthLabel || !calendarGrid) return;

  monthLabel.textContent = `${monthNames[currentMonth]} ${currentYear}`;
  calendarGrid.innerHTML = '';

  // Day names headers
  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  daysOfWeek.forEach(day => {
    const el = document.createElement('div');
    el.className = 'calendar-day-name';
    el.textContent = day;
    calendarGrid.appendChild(el);
  });

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const today = new Date();

  // Add empty placeholders for previous month padding
  for (let i = 0; i < firstDayIndex; i++) {
    const empty = document.createElement('div');
    calendarGrid.appendChild(empty);
  }

  // Create buttons for each day of the month
  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(currentYear, currentMonth, day);
    const btn = document.createElement('button');
    btn.className = 'calendar-day-btn';
    btn.textContent = day;
    btn.type = 'button';

    // Disable past dates and weekends (assuming Sunday=0, Saturday=6)
    const isPast = dateObj.setHours(23,59,59,999) < today.setHours(0,0,0,0);
    const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

    if (isPast || isWeekend) {
      btn.disabled = true;
    } else {
      // Highlight today
      if (
        day === new Date().getDate() && 
        currentMonth === new Date().getMonth() && 
        currentYear === new Date().getFullYear()
      ) {
        btn.classList.add('today');
      }

      // Check if selected
      if (
        selectedDate && 
        day === selectedDate.getDate() && 
        currentMonth === selectedDate.getMonth() && 
        currentYear === selectedDate.getFullYear()
      ) {
        btn.classList.add('selected');
      }

      btn.addEventListener('click', () => {
        // Clear previous selection
        document.querySelectorAll('.calendar-day-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedDate = new Date(currentYear, currentMonth, day);
        onDateSelected(selectedDate);
      });
    }

    calendarGrid.appendChild(btn);
  }
}

/* ==========================================
   3. Interactive Booking System Logic
   ========================================== */
const allTimeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
let selectedTimeSlot = null;

function initBookingSystem() {
  // Setup bookings tabs
  const tabBook = document.getElementById('tab-book');
  const tabDashboard = document.getElementById('tab-dashboard');
  const paneBook = document.getElementById('pane-book');
  const paneDashboard = document.getElementById('pane-dashboard');

  if (tabBook && tabDashboard && paneBook && paneDashboard) {
    tabBook.addEventListener('click', () => {
      tabBook.classList.add('active');
      tabDashboard.classList.remove('active');
      paneBook.classList.add('active');
      paneDashboard.classList.remove('active');
    });

    tabDashboard.addEventListener('click', () => {
      tabDashboard.classList.add('active');
      tabBook.classList.remove('active');
      paneDashboard.classList.add('active');
      paneBook.classList.remove('active');
      renderBookingsDashboard();
    });
  }

  // Handle Form Submission
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleBookingSubmit();
    });
  }

  // Modal Close Button
  const closeModalBtn = document.getElementById('close-modal-btn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      const modal = document.getElementById('success-modal');
      if (modal) modal.classList.remove('show');
    });
  }

  // Pre-select today if it's weekday, otherwise select first available next day
  const defaultDay = new Date();
  if (defaultDay.getDay() !== 0 && defaultDay.getDay() !== 6) {
    selectedDate = defaultDay;
    onDateSelected(selectedDate);
  } else {
    // Skip to Monday
    const offset = defaultDay.getDay() === 0 ? 1 : 2;
    defaultDay.setDate(defaultDay.getDate() + offset);
    selectedDate = defaultDay;
    onDateSelected(selectedDate);
  }
}

function onDateSelected(date) {
  const slotsTitle = document.getElementById('slots-title');
  const slotsGrid = document.getElementById('slots-grid');
  if (!slotsTitle || !slotsGrid) return;

  const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  slotsTitle.textContent = `Available Slots on ${formattedDate}`;
  slotsGrid.innerHTML = '';
  selectedTimeSlot = null;

  // Retrieve existing bookings to find blocked slots
  const bookings = getStoredBookings();
  const dateKey = getISOFormat(date);
  const blockedSlots = bookings
    .filter(b => b.date === dateKey)
    .map(b => b.timeSlot);

  // Generate Slots
  allTimeSlots.forEach(slot => {
    const btn = document.createElement('button');
    btn.className = 'slot-btn';
    btn.textContent = slot;
    btn.type = 'button';

    if (blockedSlots.includes(slot)) {
      btn.disabled = true;
    } else {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedTimeSlot = slot;
      });
    }

    slotsGrid.appendChild(btn);
  });
}

function handleBookingSubmit() {
  if (!selectedDate) {
    alert("Please select a date from the calendar first.");
    return;
  }
  if (!selectedTimeSlot) {
    alert("Please select an available time slot.");
    return;
  }

  const patientName = document.getElementById('patient-name').value.trim();
  const patientEmail = document.getElementById('patient-email').value.trim();
  const patientPhone = document.getElementById('patient-phone').value.trim();
  const consultType = document.getElementById('consult-type').value;
  const diabetesType = document.getElementById('diabetes-type').value;
  const notes = document.getElementById('appointment-notes').value.trim();

  if (!patientName || !patientEmail || !patientPhone) {
    alert("Please fill in your Name, Email, and Phone Number.");
    return;
  }

  const bookingId = 'DB-' + Math.floor(100000 + Math.random() * 900000);
  const newBooking = {
    id: bookingId,
    date: getISOFormat(selectedDate),
    timeSlot: selectedTimeSlot,
    name: patientName,
    email: patientEmail,
    phone: patientPhone,
    consultType: consultType,
    diabetesType: diabetesType,
    notes: notes,
    createdAt: new Date().toISOString()
  };

  // Save to Storage
  const bookings = getStoredBookings();
  bookings.push(newBooking);
  saveStoredBookings(bookings);

  // Show Success Modal
  showBookingSuccessModal(newBooking);

  // Reset Booking Form & calendar slots
  document.getElementById('booking-form').reset();
  renderCalendar();
  onDateSelected(selectedDate);
}

function showBookingSuccessModal(booking) {
  const modal = document.getElementById('success-modal');
  if (!modal) return;

  const dateLabel = new Date(booking.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  document.getElementById('summary-id').textContent = booking.id;
  document.getElementById('summary-type').textContent = booking.consultType === 'telehealth' ? 'Telehealth Consultation' : 'In-Person Visit';
  document.getElementById('summary-date').textContent = `${dateLabel} at ${booking.timeSlot}`;
  document.getElementById('summary-patient').textContent = booking.name;

  modal.classList.add('show');
}

function renderBookingsDashboard() {
  const container = document.getElementById('dashboard-container');
  if (!container) return;

  const bookings = getStoredBookings();

  // Sort: future/recent bookings first
  bookings.sort((a, b) => new Date(a.date) - new Date(b.date));

  if (bookings.length === 0) {
    container.innerHTML = `
      <div class="empty-bookings">
        <i class="fa-solid fa-calendar-xmark"></i>
        <h3>No Appointments Found</h3>
        <p>You haven't scheduled any appointments yet. Head back to the 'Book a Session' tab to secure a time.</p>
      </div>
    `;
    return;
  }

  let html = `<div class="bookings-list">`;
  bookings.forEach(booking => {
    const apptDate = new Date(booking.date + 'T00:00:00');
    const monthStr = apptDate.toLocaleDateString('en-US', { month: 'short' });
    const dayStr = apptDate.getDate();
    const fullDateStr = apptDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    html += `
      <div class="booking-item-card glass-card" id="booking-card-${booking.id}">
        <div class="booking-info-left">
          <div class="booking-calendar-badge">
            <span class="badge-month">${monthStr}</span>
            <span class="badge-day">${dayStr}</span>
          </div>
          <div class="booking-details-text">
            <h4>${booking.consultType === 'telehealth' ? 'Telehealth Consultation' : 'In-Person Consultation'}</h4>
            <div class="booking-meta-row">
              <span><i class="fa-regular fa-clock"></i> ${booking.timeSlot}</span>
              <span><i class="fa-regular fa-user"></i> ${booking.name} (${booking.diabetesType})</span>
              <span><i class="fa-solid fa-hashtag"></i> ${booking.id}</span>
            </div>
          </div>
        </div>
        <div class="booking-actions">
          <button class="btn btn-cancel" onclick="cancelBooking('${booking.id}')">
            <i class="fa-solid fa-trash-can"></i> Cancel
          </button>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  container.innerHTML = html;
}

window.cancelBooking = function(bookingId) {
  if (!confirm("Are you sure you want to cancel this appointment?")) return;

  let bookings = getStoredBookings();
  bookings = bookings.filter(b => b.id !== bookingId);
  saveStoredBookings(bookings);

  // Re-render
  renderBookingsDashboard();
};

// Storage Helpers
function getStoredBookings() {
  try {
    const data = localStorage.getItem('diabetes_doctor_bookings');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveStoredBookings(bookings) {
  try {
    localStorage.setItem('diabetes_doctor_bookings', JSON.stringify(bookings));
  } catch (e) {}
}

function getISOFormat(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/* ==========================================
   4. Blood Sugar Tracker / Log Evaluator
   ========================================== */
function initTracker() {
  const evalBtn = document.getElementById('evaluate-tracker-btn');
  const bsInput = document.getElementById('tracker-value');
  if (!evalBtn) return;

  if (bsInput) {
    bsInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        evalBtn.click();
      }
    });
  }

  evalBtn.addEventListener('click', () => {
    const bsValueInput = document.getElementById('tracker-value').value;
    const bsValue = parseFloat(bsValueInput);
    const unit = document.getElementById('tracker-unit').value;
    const testTime = document.getElementById('tracker-time').value;

    const placeholder = document.getElementById('result-placeholder');
    const resultDisplay = document.getElementById('result-display');

    if (isNaN(bsValue) || bsValue <= 0) {
      alert("Please enter a valid, positive blood sugar reading.");
      return;
    }

    placeholder.style.display = 'none';
    resultDisplay.style.display = 'block';

    // Normalize value to mg/dL (1 mmol/L = 18.018 mg/dL)
    let valueMg = bsValue;
    if (unit === 'mmol') {
      valueMg = bsValue * 18.0182;
    }

    let verdict = "";
    let statusClass = "";
    let suggestion = "";

    // Diagnosis Thresholds
    // Fasting Reference: Normal: 70-100, Prediabetes: 100-125, Hyperglycemia/Diabetes: >125, Hypo: <70
    // Post-meal Reference: Normal: <140, Prediabetes: 140-199, Diabetes: >=200, Hypo: <70
    if (valueMg < 70) {
      verdict = "Hypoglycemia (Low Blood Sugar)";
      statusClass = "status-danger";
      suggestion = "CRITICAL: Follow the Rule of 15 immediately. Drink 15g of rapid-acting carbohydrates (e.g. 4oz fruit juice, 3-4 glucose tablets) and retest in 15 minutes. If symptoms persist or worsen, seek immediate medical care.";
    } else if (testTime === 'fasting') {
      if (valueMg >= 70 && valueMg < 100) {
        verdict = "Normal Fasting Blood Sugar";
        statusClass = "status-normal";
        suggestion = "Great reading! Your fasting blood sugar is within the optimal range. Continue maintaining your balanced meals and active routine.";
      } else if (valueMg >= 100 && valueMg < 126) {
        verdict = "Impaired Fasting Glucose (Pre-diabetic)";
        statusClass = "status-warning";
        suggestion = "Your blood sugar is slightly elevated. Focus on regular exercise, fiber-rich whole foods, and managing stress levels. Consider reviewing this trend with Dr. Vance.";
      } else {
        verdict = "Hyperglycemia (High Blood Sugar)";
        statusClass = "status-danger";
        suggestion = "Your reading is elevated. Take your prescribed diabetic management routine. Drink extra water to flush glucose, and monitor closely. Contact the clinic if readings remain above 250 mg/dL.";
      }
    } else { // post-meal or bedtime
      if (valueMg >= 70 && valueMg < 140) {
        verdict = "Normal Post-Meal Level";
        statusClass = "status-normal";
        suggestion = "Excellent reading. Your post-meal levels are well within the targets, showing that your diet or treatment plan is effectively managing glucose surges.";
      } else if (valueMg >= 140 && valueMg < 200) {
        verdict = "Elevated Post-Meal Level (Pre-diabetic Range)";
        statusClass = "status-warning";
        suggestion = "This indicates post-meal spike. Pay attention to carbohydrate portions in your previous meal. A light 15-minute walk can help naturally lower this level.";
      } else {
        verdict = "Significant Hyperglycemia (High Blood Sugar)";
        statusClass = "status-danger";
        suggestion = "Elevated glucose reading. Follow your custom insulin/medication protocol. Hydrate well, avoid further carbohydrate intake, and consult Dr. Vance to modify meal plans.";
      }
    }

    // Render results
    const badge = document.getElementById('res-badge');
    const valueEl = document.getElementById('res-val');
    const unitEl = document.getElementById('res-unit');
    const verdictEl = document.getElementById('res-verdict');
    const suggestEl = document.getElementById('res-suggest');

    badge.className = `result-badge ${statusClass}`;
    badge.textContent = statusClass === 'status-normal' ? 'Optimal' : (statusClass === 'status-warning' ? 'Attention' : 'Alert');
    
    unitEl.textContent = unit === 'mg' ? 'mg/dL' : 'mmol/L';
    verdictEl.textContent = verdict;
    suggestEl.textContent = suggestion;

    // Pulse scaling effect on result box
    const resultBox = document.getElementById('tracker-result-box');
    if (resultBox) {
      resultBox.style.transform = 'scale(0.96)';
      setTimeout(() => {
        resultBox.style.transform = 'scale(1)';
      }, 150);
    }

    // Animate blood sugar value count-up
    animateValue(valueEl, 0, bsValue, 1000);
  });
}

/* ==========================================
   5. Simulated Diabetes AI Assistant Chatbot
   ========================================== */
const botResponses = {
  greeting: "Hello! I am Dr. Vance's Medical Assistant AI. How can I help you manage your diabetes, diet, or scheduling today?",
  
  hypo: `⚠️ **Hypoglycemia Alert (Low Blood Sugar)**
If your blood sugar is below 70 mg/dL (3.9 mmol/L) or you feel shaky, sweaty, or dizzy:
1. **Rule of 15**: Immediately consume **15g of fast-acting sugar** (e.g., 4 oz of juice/soda, 3-4 glucose tablets, or 1 tablespoon of honey).
2. **Rest**: Wait 15 minutes.
3. **Retest**: Check blood sugar again. If still below 70, repeat steps.
4. **Eat**: Once normal, eat a small snack with complex carbs and protein (e.g. crackers and cheese) to stabilize.
*Note: In case of confusion, loss of consciousness, or extreme symptoms, dial emergency services immediately.*`,
  
  hyper: `⚠️ **Hyperglycemia Info (High Blood Sugar)**
If your blood sugar is consistently elevated above 180 mg/dL (or >250 mg/dL):
1. **Hydrate**: Drink plenty of water to help kidneys flush excess glucose.
2. **Medication**: Review your insulin/medication compliance.
3. **Check Ketones**: If you have Type 1 Diabetes and glucose is over 240 mg/dL, check for urine ketones. If ketones are moderate/high, contact clinic immediately.
4. **Activity**: Avoid strenuous exercise if glucose is >250 mg/dL with ketones, as it can raise levels. Otherwise, a light walk can help.`,
  
  booking: "I can help with that! You can schedule an appointment directly on this page under the **Appointment Booking** section. Simply choose an available date, pick a time slot, fill out the form, and confirm. If you have trouble, let me know!",
  
  hours: "Dr. Vance's Clinic hours are **Monday through Friday, 8:00 AM to 5:00 PM**. We are closed on weekends and major public holidays.",
  
  address: "Our clinic is located at:\n**Suite 210, 450 Medical Plaza, Metropolis**. Underground parking is free for clinic patients.",
  
  diet: `🥗 **Diabetes Nutrition Basics**
Managing carbs is the key to steady glucose levels:
- **Glycemic Index**: Focus on low-GI foods like leafy greens, legumes, oats, and berries.
- **Plate Method**: Fill half your plate with non-starchy veggies, a quarter with lean protein, and a quarter with whole grains.
- **Hydration**: Choose water or unsweetened tea. Avoid sugary sodas or fruit juices.
- **Portion Control**: Dr. Vance can create a highly tailored meal plan for you during a consultation.`,
  
  disclaimer: "\n\n*Disclaimer: I am an AI, not a doctor. This advice is educational. For diagnostic assessment and custom treatment plans, please consult Dr. Evelyn Vance.*",
  
  default: "I understand. I can help answer questions about Type 1 & 2 diabetes management, hypoglycemia recovery, recommended diets, or help you schedule a clinic consultation. What would you like to explore?"
};

function initChatbot() {
  const trigger = document.getElementById('chat-trigger');
  const panel = document.getElementById('chat-panel');
  const closeBtn = document.getElementById('chat-close');
  const chatForm = document.getElementById('chat-form-container');
  const chatInput = document.getElementById('chat-text-input');
  const chatBody = document.getElementById('chat-body-messages');

  if (!trigger || !panel || !closeBtn || !chatForm || !chatInput || !chatBody) return;

  // Toggle open
  trigger.addEventListener('click', () => {
    panel.classList.toggle('show');
    // Scroll to bottom of chat
    chatBody.scrollTop = chatBody.scrollHeight;
  });

  // Toggle close
  closeBtn.addEventListener('click', () => {
    panel.classList.remove('show');
  });

  // Handle send message
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;

    // Append user message
    appendMessage(query, 'user');
    chatInput.value = '';

    // Show bot typing
    showTypingIndicator();

    // Process and respond with delay
    setTimeout(() => {
      removeTypingIndicator();
      const response = processQuery(query);
      appendMessage(response, 'bot');
    }, 1200);
  });

  // Quick chips
  window.handleChipClick = function(keyword) {
    chatInput.value = getChipText(keyword);
    chatForm.dispatchEvent(new Event('submit'));
  };
}

function getChipText(keyword) {
  switch(keyword) {
    case 'hypo': return "What should I do for low blood sugar?";
    case 'hyper': return "What should I do for high blood sugar?";
    case 'diet': return "Can you give me dietary tips?";
    case 'book': return "How do I book an appointment?";
    default: return "";
  }
}

function showTypingIndicator() {
  const chatBody = document.getElementById('chat-body-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg chat-msg-bot typing-indicator';
  div.id = 'typing-indicator-el';
  div.innerHTML = `
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
  `;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typing-indicator-el');
  if (indicator) indicator.remove();
}

function appendMessage(text, sender) {
  const chatBody = document.getElementById('chat-body-messages');
  const div = document.createElement('div');
  div.className = `chat-msg chat-msg-${sender}`;

  // Simple markdown conversion for newlines and bold markers
  let formatted = text
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  div.innerHTML = formatted;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function processQuery(query) {
  const lower = query.toLowerCase();
  
  if (lower.includes('low') || lower.includes('hypo') || lower.includes('dizzy') || lower.includes('sweat') || lower.includes('shake')) {
    return botResponses.hypo + botResponses.disclaimer;
  }
  if (lower.includes('high') || lower.includes('hyper') || lower.includes('thirsty') || lower.includes('pee') || lower.includes('urinate')) {
    return botResponses.hyper + botResponses.disclaimer;
  }
  if (lower.includes('book') || lower.includes('appointment') || lower.includes('schedule') || lower.includes('reserve') || lower.includes('consult')) {
    return botResponses.booking;
  }
  if (lower.includes('hour') || lower.includes('time') || lower.includes('open') || lower.includes('day')) {
    return botResponses.hours;
  }
  if (lower.includes('location') || lower.includes('address') || lower.includes('where') || lower.includes('clinic')) {
    return botResponses.address;
  }
  if (lower.includes('diet') || lower.includes('eat') || lower.includes('food') || lower.includes('carb') || lower.includes('nutrition')) {
    return botResponses.diet + botResponses.disclaimer;
  }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey') || lower.includes('morning') || lower.includes('afternoon')) {
    return botResponses.greeting;
  }
  
  return botResponses.default;
}

/* ==========================================
   6. Motion & Visual Animations Utilities
   ========================================== */
function animateValue(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const precision = end % 1 === 0 ? 0 : 1;
    obj.innerHTML = (progress * (end - start) + start).toFixed(precision);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: "0px 0px -40px 0px"
  });

  reveals.forEach(el => observer.observe(el));
}

function initActiveNavLinks() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let currentSectionId = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.pageYOffset >= (sectionTop - 180)) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });
}
