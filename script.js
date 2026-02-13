document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const loginOverlay = document.getElementById('login-overlay');
    const appContainer = document.getElementById('app-container');
    const googleLoginBtn = document.getElementById('google-login-btn');
    const logoutBtn = document.getElementById('logout-btn');

    // Dashboard Elements
    const userNameDisplay = document.getElementById('user-name');
    const welcomeNameDisplay = document.getElementById('welcome-name');
    const diseaseSelector = document.getElementById('disease-selector');
    const doctorSearch = document.getElementById('doctor-search');
    const bookingList = document.getElementById('booking-list');

    // Upload & Empty State
    const mainUploadBtn = document.getElementById('main-upload-btn');
    const emptyStateView = document.getElementById('empty-state-view');
    const analysisView = document.getElementById('analysis-view');
    const newUploadBtn = document.getElementById('new-upload-btn'); // In header
    const uploadPulseContainer = document.querySelector('.upload-pulse-container');
    const pulseText = document.querySelector('.pulse-text');

    // Modals
    const bookingModal = document.getElementById('booking-modal');
    const successModal = document.getElementById('success-modal');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const confirmPayBtn = document.getElementById('confirm-pay-btn');
    const closeSuccessBtn = document.getElementById('close-success-btn');

    // Modal Data Elements
    const modalDocName = document.getElementById('modal-doc-name');
    const modalHospName = document.getElementById('modal-hosp-name');
    const modalPrice = document.getElementById('modal-price');
    const successDocName = document.getElementById('success-doc'); // New ID needed in HTML? Or use existing

    // State
    let currentScenario = 'thyroid';
    let selectedDoctor = null;
    let chartInstance = null;

    // --- CONSTANTS & DATA ---
    const SCENARIOS = {
        thyroid: {
            alert: "Thyroid Alert",
            trend: "↑ 72% in 14 months",
            value: "TSH 7.2",
            desc: "Hypothyroidism worsening",
            color: '#ef4444',
            chart: { labels: ["Jan '25", "Jul '25", "Dec '25", "Feb '26"], data: [4.2, 5.1, 6.8, 7.2] },
            doctors: [
                { id: 1, name: "Dr. Rao", title: "Endocrinologist", hospital: "Fortis Hospital", price: 850, rating: 4.8, location: "2.3km" },
                { id: 2, name: "Dr. Sharma", title: "Endocrinologist", hospital: "Apollo Hospital", price: 900, rating: 4.7, location: "1.8km" },
                { id: 101, name: "Dr. Gupta", title: "Endocrinologist", hospital: "Max Healthcare", price: 950, rating: 4.9, location: "3.5km" }
            ]
        },
        diabetes: {
            alert: "Diabetes Risk",
            trend: "↑ HbA1c spiking",
            value: "HbA1c 7.2%",
            desc: "Pre-diabetes progression",
            color: '#f59e0b',
            chart: { labels: ["Jan", "Apr", "Aug", "Feb"], data: [5.8, 6.0, 6.4, 7.2] },
            doctors: [
                { id: 3, name: "Dr. Verma", title: "Diabetologist", hospital: "Sugar Clinics", price: 1000, rating: 4.9, location: "1.5km" },
                { id: 4, name: "Dr. Khan", title: "Endocrinologist", hospital: "Max Specialty", price: 1200, rating: 4.6, location: "3.2km" }
            ]
        },
        lipid: {
            alert: "Cholesterol Warning",
            trend: "↑ LDL Critical",
            value: "LDL 155",
            desc: "Cardiovascular strain",
            color: '#dc2626',
            chart: { labels: ["Jan", "May", "Oct", "Feb"], data: [110, 115, 130, 155] },
            doctors: [
                { id: 5, name: "Dr. Trehan", title: "Cardiologist", hospital: "Escorts Heart Inst", price: 2000, rating: 5.0, location: "4.5km" },
                { id: 6, name: "Dr. Pande", title: "Cardiologist", hospital: "Asian Heart Inst", price: 1800, rating: 4.8, location: "5.0km" }
            ]
        },
        kidney: {
            alert: "Kidney Function",
            trend: "→ Stable but High",
            value: "Creatinine 1.4",
            desc: "Early stage monitoring",
            color: '#3b82f6',
            chart: { labels: ["Jan", "Jun", "Dec", "Feb"], data: [0.9, 1.0, 1.2, 1.4] },
            doctors: [
                { id: 7, name: "Dr. Sethi", title: "Nephrologist", hospital: "BLK Super Specialty", price: 1400, rating: 4.7, location: "3.8km" }
            ]
        }
    };

    // --- 1. AUTHENTICATION ---
    function checkAuth() {
        const user = localStorage.getItem('medroute_user');
        if (user) {
            const userData = JSON.parse(user);
            loginOverlay.classList.add('hidden');
            appContainer.classList.remove('hidden');
            userNameDisplay.innerText = userData.name;
            welcomeNameDisplay.innerText = userData.name;
            loadBookings();

            // Default to empty state on load unless user has navigated? 
            // For demo, always show empty state first to allow "Upload Flow" demonstration
            showEmptyState();
        } else {
            loginOverlay.classList.remove('hidden');
            appContainer.classList.add('hidden');
        }
    }

    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', () => {
            const originalContent = googleLoginBtn.innerHTML;
            googleLoginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';
            setTimeout(() => {
                const fakeUser = { name: "Dipesh", email: "dipesh@example.com", loggedIn: true };
                localStorage.setItem('medroute_user', JSON.stringify(fakeUser));
                checkAuth();
                googleLoginBtn.innerHTML = originalContent; // Reset for next time (logout)
            }, 1000);
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('medroute_user');
            checkAuth(); // Should show login overlay
            // Also logic to clear current view
            showEmptyState();
        });
    }

    // --- 2. DASHBOARD VIEW LOGIC ---
    function showEmptyState() {
        emptyStateView.classList.remove('hidden');
        analysisView.classList.add('hidden');
        if (mainUploadBtn) {
            mainUploadBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i>';
            pulseText.innerText = "Upload your first report to generate insights";
        }
    }

    // --- 3. UPLOAD FLOW ---
    if (mainUploadBtn) {
        mainUploadBtn.addEventListener('click', () => {
            // Stage 1: Uploading
            mainUploadBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            pulseText.innerText = "Uploading secure document...";

            setTimeout(() => {
                // Stage 2: Analyzing
                pulseText.innerText = "Analyzing TSH levels & history...";

                setTimeout(() => {
                    // Stage 3: Success & Switch
                    pulseText.innerText = "Analysis Complete!";
                    setTimeout(() => {
                        emptyStateView.classList.add('hidden');
                        analysisView.classList.remove('hidden');
                        renderDashboard('thyroid'); // Default to Thyroid
                    }, 500);
                }, 1000);
            }, 1000);
        });
    }

    if (newUploadBtn) {
        newUploadBtn.addEventListener('click', () => {
            showEmptyState();
        });
    }

    // --- 4. SCENARIO & SEARCH LOGIC ---
    if (diseaseSelector) {
        diseaseSelector.addEventListener('change', (e) => {
            renderDashboard(e.target.value);
        });
    }

    if (doctorSearch) {
        doctorSearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            // Debounce could be added here, but direct is fine for demo
            if (term.includes('diabet')) {
                diseaseSelector.value = 'diabetes';
                renderDashboard('diabetes');
            } else if (term.includes('heart') || term.includes('cardio') || term.includes('cholesterol')) {
                diseaseSelector.value = 'lipid';
                renderDashboard('lipid');
            } else if (term.includes('kidney') || term.includes('renal')) {
                diseaseSelector.value = 'kidney';
                renderDashboard('kidney');
            } else if (term.includes('thyroid')) {
                diseaseSelector.value = 'thyroid';
                renderDashboard('thyroid');
            }
        });
    }

    function renderDashboard(scenarioKey) {
        currentScenario = scenarioKey;
        const data = SCENARIOS[scenarioKey];
        if (!data) return;

        // Animate transition?
        const riskCard = document.getElementById('risk-card');
        if (riskCard) {
            // Update Risk Data
            document.getElementById('risk-title').innerText = data.alert;
            document.getElementById('risk-value').innerText = data.value;
            document.getElementById('risk-trend').innerText = data.trend;
            document.getElementById('risk-desc').innerText = data.desc;

            // Color Themes
            riskCard.style.borderLeftColor = data.color;
            document.querySelector('.risk-trend').style.color = data.color;
            document.querySelector('.card-header-risk').style.color = data.color;
        }

        renderChart(data);
        renderDoctors(data.doctors);
    }

    function renderChart(data) {
        const ctxCanvas = document.getElementById('healthChart');
        if (!ctxCanvas) return;
        const ctx = ctxCanvas.getContext('2d');

        if (chartInstance) {
            chartInstance.destroy();
        }

        // Gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, hexToRgbA(data.color, 0.5));
        gradient.addColorStop(1, hexToRgbA(data.color, 0));

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.chart.labels,
                datasets: [{
                    label: 'Biomarker Level',
                    data: data.chart.data,
                    borderColor: data.color,
                    backgroundColor: gradient,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: data.color,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                },
                plugins: {
                    legend: { display: false },
                    annotation: {
                        annotations: {
                            line1: {
                                type: 'line',
                                yMin: data.chart.data[0], // Arbitrary ref line or dynamic?
                                yMax: data.chart.data[0],
                                borderColor: 'rgba(0,0,0,0.1)',
                                borderWidth: 1,
                                borderDash: [5, 5]
                            }
                        }
                    }
                },
                scales: {
                    x: { grid: { display: false } },
                    y: { border: { display: false } }
                }
            }
        });
    }

    function renderDoctors(doctors) {
        const list = document.getElementById('hospital-list');
        if (!list) return;
        list.innerHTML = '';

        doctors.forEach((doc, index) => {
            const card = document.createElement('div');
            card.className = 'hospital-card';
            card.style.opacity = '0'; // For animation
            card.innerHTML = `
                <div class="card-header">
                    <span>${doc.hospital}</span>
                    <span class="tag-best">Best Match</span>
                </div>
                <div class="card-body">
                    <div class="rating"><i class="fa-solid fa-star"></i> ${doc.rating}</div>
                    <h4>${doc.name} <small style="color:#64748b; font-weight:400">(${doc.title})</small></h4>
                    <div class="details">
                        <span>₹${doc.price}</span>
                        <span>${doc.location}</span>
                    </div>
                    <button class="btn btn-primary btn-block" onclick="window.openBooking(${doc.id})">Book Now</button>
                </div>
            `;
            list.appendChild(card);

            // Stagger animation
            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    // --- 5. BOOKING & MODAL LOGIC ---
    // Make wrapper global for HTML onclick access
    window.openBooking = function (docId) {
        // Search in all scenarios for the doctor
        const allDocs = Object.values(SCENARIOS).flatMap(s => s.doctors);
        selectedDoctor = allDocs.find(d => d.id === docId);

        if (selectedDoctor) {
            modalDocName.innerText = selectedDoctor.name;
            modalHospName.innerText = selectedDoctor.hospital;
            modalPrice.innerText = `₹${selectedDoctor.price}`;
            bookingModal.classList.remove('hidden');
        }
    };

    // Close Modals
    closeModalBtns.forEach(btn => btn.addEventListener('click', () => {
        bookingModal.classList.add('hidden');
        // also hide success modal if it uses close-modal class
    }));

    // Close modal on click outside
    window.onclick = function (event) {
        if (event.target == bookingModal) {
            bookingModal.classList.add('hidden');
        }
        if (event.target == successModal) {
            successModal.classList.add('hidden');
        }
    };

    if (confirmPayBtn) {
        confirmPayBtn.addEventListener('click', () => {
            const originalText = confirmPayBtn.innerHTML;
            confirmPayBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

            setTimeout(() => {
                // Save Booking
                saveBooking(selectedDoctor);

                // Switch Modals
                bookingModal.classList.add('hidden');

                const successDoc = document.getElementById('success-doc');
                if (successDoc) successDoc.innerText = selectedDoctor.name;

                successModal.classList.remove('hidden');

                confirmPayBtn.innerHTML = originalText;

                // Refresh sidebar
                loadBookings();

            }, 1500);
        });
    }

    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            successModal.classList.add('hidden');
        });
    }

    function saveBooking(doctor) {
        const bookings = JSON.parse(localStorage.getItem('medroute_bookings') || '[]');

        // Pick selected date/time (mocked for now, or read from DOM if we implement selection logic)
        // For urgency, let's just grab "Feb 14, 02:00 PM" or whatever is active
        const newBooking = {
            doc: doctor.name,
            spec: doctor.title,
            date: "Feb 14", // Hardcoded per prompt request demo flow
            time: "02:00 PM",
            timestamp: new Date().toISOString()
        };

        bookings.push(newBooking);
        localStorage.setItem('medroute_bookings', JSON.stringify(bookings));
    }

    function loadBookings() {
        if (!bookingList) return;
        const bookings = JSON.parse(localStorage.getItem('medroute_bookings') || '[]');
        bookingList.innerHTML = '';

        if (bookings.length === 0) {
            bookingList.innerHTML = '<div class="empty-state" style="padding:10px; color:#94a3b8; font-size:0.8rem">No upcoming visits</div>';
            return;
        }

        bookings.forEach(b => {
            const item = document.createElement('div');
            item.className = 'booking-item';
            // Styling for sidebar item
            item.innerHTML = `
                <div style="font-weight:600; font-size:0.85rem">${b.doc}</div>
                <div style="font-size:0.75rem; color:#64748b">${b.spec}</div>
                <div style="font-size:0.75rem; color:#0d9488; margin-top:2px"><i class="fa-solid fa-calendar-check"></i> ${b.date}, ${b.time}</div>
            `;
            bookingList.prepend(item); // Newest first
        });
    }

    // --- UTILS ---
    function hexToRgbA(hex, alpha) {
        var c;
        if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
            c = hex.substring(1).split('');
            if (c.length == 3) {
                c = [c[0], c[0], c[1], c[1], c[2], c[2]];
            }
            c = '0x' + c.join('');
            return 'rgba(' + [(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',') + ',' + alpha + ')';
        }
        return 'rgba(0,0,0,0)';
    }

    // Initialize
    checkAuth();

    // Date/Time chip selection mock logic
    const dateChips = document.querySelectorAll('.date-chip');
    dateChips.forEach(chip => {
        chip.addEventListener('click', () => {
            dateChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });

    const timeChips = document.querySelectorAll('.time-chip');
    timeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            timeChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });

    // ---------- APPOINTMENTS PAGE ----------
    const navItems = document.querySelectorAll('.nav-item');
    const appointmentsView = document.getElementById('appointments-view');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            if (item.innerText.includes('Appointments')) {
                analysisView.classList.add('hidden');
                emptyStateView.classList.add('hidden');
                appointmentsView.classList.remove('hidden');
                renderAppointments();
            }
        });
    });

    function renderAppointments() {
        const container = document.getElementById('appointments-list');
        const bookings = JSON.parse(localStorage.getItem('medroute_bookings') || '[]');

        container.innerHTML = '';

        if (bookings.length === 0) {
            container.innerHTML = '<p style="color:#94a3b8;">No appointments booked yet.</p>';
            return;
        }

        bookings.forEach(b => {
            const card = document.createElement('div');
            card.className = 'hospital-card';
            card.innerHTML = `
            <div class="card-body">
                <h4>${b.doc} <small style="color:#64748b;">(${b.spec})</small></h4>
                <p style="margin:5px 0; color:#64748b;">
                    <i class="fa-solid fa-calendar"></i> ${b.date}, ${b.time}
                </p>
                <span class="tag-best">Confirmed</span>
            </div>
        `;
            container.appendChild(card);
        });
    }
    const reportsView = document.getElementById('reports-view');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (item.innerText.includes('Reports')) {
                analysisView.classList.add('hidden');
                emptyStateView.classList.add('hidden');
                appointmentsView.classList.add('hidden');
                reportsView.classList.remove('hidden');
            }
        });
    });

});
