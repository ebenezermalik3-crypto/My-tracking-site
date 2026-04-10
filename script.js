/* ==================== SAMPLE DATA ==================== */

const trackingDatabase = {
    'TRK123456': {
        tracking: 'TRK123456',
        status: 'In Transit',
        recipient: 'John Doe',
        address: '123 Main St, Los Angeles, CA 90001',
        phone: '(555) 123-4567',
        signatureRequired: 'Yes',
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
        weight: '2.5 lbs',
        expectedDate: 'Tomorrow, 2:00 PM',
        timeline: [
            { status: 'Pending', time: 'Apr 8, 2:30 PM', description: 'Package picked up', location: 'New York, NY', active: true },
            { status: 'In Transit', time: 'Apr 8, 8:15 PM', description: 'In transit to distribution center', location: 'Philadelphia, PA', active: true },
            { status: 'In Transit', time: 'Apr 9, 6:00 AM', description: 'Arrived at regional hub', location: 'Chicago, IL', active: true, current: true },
            { status: 'Out for Delivery', time: 'Tomorrow, 8:00 AM', description: 'Out for delivery', location: 'Los Angeles, CA', active: false },
            { status: 'Delivered', time: 'Tomorrow, 2:00 PM', description: 'Package delivered', location: 'Los Angeles, CA', active: false }
        ],
        location: { lat: 34.0522, lng: -118.2437 }
    },
    'TRK789012': {
        tracking: 'TRK789012',
        status: 'Delivered',
        recipient: 'Jane Smith',
        address: '456 Oak Ave, Miami, FL 33101',
        phone: '(555) 987-6543',
        signatureRequired: 'No',
        origin: 'Seattle, WA',
        destination: 'Miami, FL',
        weight: '1.8 lbs',
        expectedDate: 'Today, 5:30 PM',
        timeline: [
            { status: 'Pending', time: 'Apr 7, 10:00 AM', description: 'Package picked up', location: 'Seattle, WA', active: true },
            { status: 'In Transit', time: 'Apr 7, 2:45 PM', description: 'In transit', location: 'Denver, CO', active: true },
            { status: 'Out for Delivery', time: 'Apr 8, 9:00 AM', description: 'Out for delivery', location: 'Miami, FL', active: true },
            { status: 'Delivered', time: 'Apr 9, 3:15 PM', description: 'Successfully delivered', location: 'Miami, FL', active: true, current: true }
        ],
        location: { lat: 25.7617, lng: -80.1918 }
    },
    'TRK345678': {
        tracking: 'TRK345678',
        status: 'Out for Delivery',
        recipient: 'Mike Johnson',
        address: '789 Pine Rd, Houston, TX 77001',
        phone: '(555) 456-7890',
        signatureRequired: 'Yes',
        origin: 'Dallas, TX',
        destination: 'Houston, TX',
        weight: '3.2 lbs',
        expectedDate: 'Today, 6:00 PM',
        timeline: [
            { status: 'Pending', time: 'Apr 9, 7:00 AM', description: 'Package picked up', location: 'Dallas, TX', active: true },
            { status: 'In Transit', time: 'Apr 9, 10:30 AM', description: 'In transit', location: 'Between Dallas & Houston', active: true },
            { status: 'Out for Delivery', time: 'Apr 9, 1:00 PM', description: 'Out for delivery', location: 'Houston, TX', active: true, current: true },
            { status: 'Delivered', time: 'Apr 9, 6:00 PM', description: 'Delivering now', location: 'Houston, TX', active: false }
        ],
        location: { lat: 29.7604, lng: -95.3698 }
    }
};

let currentUser = null;
let adminLoggedIn = false;
let shipments = [...Object.values(trackingDatabase)];
let currentEditingShipment = null;
let map = null;

/* ==================== PAGE NAVIGATION ==================== */

function showPage(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.add('hidden'));
    document.getElementById(pageId).classList.remove('hidden');
}

function showHome() {
    showPage('home-page');
    currentUser = null;
    adminLoggedIn = false;
}

function showLogin() {
    showPage('login-page');
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
}

function showAdmin() {
    showPage('admin-page');
    if (adminLoggedIn) {
        document.getElementById('admin-login').classList.add('hidden');
        document.getElementById('admin-content').classList.remove('hidden');
    } else {
        document.getElementById('admin-login').classList.remove('hidden');
        document.getElementById('admin-content').classList.add('hidden');
    }
}

function showAbout() {
    showPage('about-page');
}

function showContact() {
    showPage('contact-page');
    document.getElementById('contact-form').reset();
}

function showFAQ() {
    showPage('faq-page');
}

/* ==================== TRACKING FUNCTIONALITY ==================== */

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        searchTracking();
    }
}

function searchTracking() {
    const trackingInput = document.getElementById('tracking-input').value.toUpperCase().trim();
    if (trackingInput) {
        searchTrackingWithNumber(trackingInput);
    } else {
        alert('Please enter a tracking number');
    }
}

function searchTrackingWithNumber(trackingNumber) {
    const shipment = trackingDatabase[trackingNumber.toUpperCase()];

    if (!shipment) {
        alert('Tracking number not found. Please try one of the demo numbers.');
        return;
    }

    // Populate results page
    document.getElementById('tracking-number').textContent = shipment.tracking;
    document.getElementById('current-status').textContent = shipment.status;
    document.getElementById('status-description').textContent = getStatusDescription(shipment.status);
    document.getElementById('origin').textContent = shipment.origin;
    document.getElementById('destination').textContent = shipment.destination;
    document.getElementById('expected-date').textContent = shipment.expectedDate;
    document.getElementById('weight').textContent = shipment.weight;
    document.getElementById('recipient-name').textContent = shipment.recipient;
    document.getElementById('recipient-address').textContent = shipment.address;
    document.getElementById('recipient-phone').textContent = shipment.phone;
    document.getElementById('signature-required').textContent = shipment.signatureRequired;

    // Update status badge
    updateStatusBadge(shipment.status);

    // Generate timeline
    generateTimeline(shipment.timeline);

    // Initialize map
    initializeMap(shipment.location);

    // Show results page
    showPage('results-page');
    document.getElementById('tracking-input').value = '';
}

function getStatusDescription(status) {
    const descriptions = {
        'Pending': 'Your package is being prepared for shipment.',
        'In Transit': 'Your package is on its way! It\'s in our delivery network.',
        'Out for Delivery': 'Your package is out for delivery today. Expected soon!',
        'Delivered': 'Your package has been successfully delivered. Thank you!'
    };
    return descriptions[status] || 'Tracking your package...';
}

function updateStatusBadge(status) {
    const badge = document.getElementById('status-badge');
    badge.className = 'status-badge';

    switch (status) {
        case 'Pending':
            badge.classList.add('pending');
            badge.innerHTML = '<i class="fas fa-hourglass-half"></i><span>Pending</span>';
            break;
        case 'In Transit':
            badge.classList.add('in-transit');
            badge.innerHTML = '<i class="fas fa-truck"></i><span>In Transit</span>';
            break;
        case 'Out for Delivery':
            badge.classList.add('out-delivery');
            badge.innerHTML = '<i class="fas fa-map-marker-alt"></i><span>Out for Delivery</span>';
            break;
        case 'Delivered':
            badge.classList.add('delivered');
            badge.innerHTML = '<i class="fas fa-check-circle"></i><span>Delivered</span>';
            break;
    }
}

function generateTimeline(timelineData) {
    const timelineContainer = document.getElementById('timeline');
    timelineContainer.innerHTML = '';

    timelineData.forEach((item, index) => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';

        if (item.active) timelineItem.classList.add('active');
        if (item.current) timelineItem.classList.add('current');

        timelineItem.innerHTML = `
            <div class="timeline-item-time">
                <i class="fas fa-clock"></i>
                ${item.time}
            </div>
            <div class="timeline-item-title">${item.status}</div>
            <div class="timeline-item-description">${item.description} • ${item.location}</div>
        `;

        timelineContainer.appendChild(timelineItem);
    });
}

/* ==================== MAP INITIALIZATION ==================== */

function initializeMap(location) {
    // Remove existing map if it exists
    const mapContainer = document.getElementById('map');
    mapContainer.innerHTML = '';

    if (map) {
        map.remove();
    }

    // Initialize Leaflet map
    map = L.map(mapContainer).setView([location.lat, location.lng], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    // Add marker for package location
    L.marker([location.lat, location.lng], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(map)
        .bindPopup('<b>Package Location</b><br>Current delivery location')
        .openPopup();
}

/* ==================== AUTHENTICATION ==================== */

function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Demo credentials
    if (email === 'demo@email.com' && password === 'demo123') {
        currentUser = { email: email, orders: 3 };
        alert('Welcome back! You have 3 tracked orders.');
        showHome();
    } else {
        alert('Invalid credentials. Use demo@email.com / demo123');
    }
}

function handleAdminLogin(event) {
    event.preventDefault();

    const username = document.getElementById('admin-user').value;
    const password = document.getElementById('admin-pass').value;

    if (username === 'admin' && password === 'admin123') {
        adminLoggedIn = true;
        document.getElementById('admin-login').classList.add('hidden');
        document.getElementById('admin-content').classList.remove('hidden');
        populateShipmentsTable();
    } else {
        alert('Invalid admin credentials. Use admin / admin123');
    }
}

function handleAdminLogout() {
    adminLoggedIn = false;
    document.getElementById('admin-login').classList.remove('hidden');
    document.getElementById('admin-content').classList.add('hidden');
    document.getElementById('admin-user').value = '';
    document.getElementById('admin-pass').value = '';
    showAdmin();
}

/* ==================== ADMIN DASHBOARD ==================== */

function toggleAddShipment() {
    const form = document.getElementById('add-shipment-form');
    form.classList.toggle('hidden');
}

function handleAddShipment(event) {
    event.preventDefault();

    const newShipment = {
        tracking: document.getElementById('new-tracking').value.toUpperCase(),
        recipient: document.getElementById('new-recipient').value,
        origin: document.getElementById('new-origin').value,
        destination: document.getElementById('new-destination').value,
        status: document.getElementById('new-status').value,
        expectedDate: document.getElementById('new-date').value,
        address: 'Address to be confirmed',
        phone: '(555) 000-0000',
        signatureRequired: 'No',
        weight: 'TBD',
        timeline: [
            { status: 'Pending', time: new Date().toLocaleString(), description: 'Package pending', location: document.getElementById('new-origin').value, active: true, current: true }
        ],
        location: { lat: 40.7128, lng: -74.0060 }
    };

    shipments.push(newShipment);
    trackingDatabase[newShipment.tracking] = newShipment;

    alert(`Shipment ${newShipment.tracking} added successfully!`);

    document.getElementById('add-shipment-form').reset();
    document.getElementById('add-shipment-form').classList.add('hidden');
    populateShipmentsTable();
}

function populateShipmentsTable() {
    const tbody = document.getElementById('shipments-tbody');
    tbody.innerHTML = '';

    shipments.forEach((shipment, index) => {
        const row = tbody.insertRow();

        const statusClass = shipment.status.toLowerCase()
            .replace(' ', '-')
            .replace('out for delivery', 'out');

        row.innerHTML = `
            <td><strong>${shipment.tracking}</strong></td>
            <td>${shipment.recipient}</td>
            <td>${shipment.origin} → ${shipment.destination}</td>
            <td><span class="status-badge-table ${statusClass}">
                <span class="status-dot"></span>${shipment.status}
            </span></td>
            <td>${shipment.expectedDate}</td>
            <td>
                <button class="btn-edit" onclick="openEditModal(${index})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-delete" onclick="deleteShipment(${index})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
    });
}

function openEditModal(index) {
    currentEditingShipment = index;
    document.getElementById('modal-status').value = shipments[index].status;
    document.getElementById('modal-notes').value = '';
    document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
    currentEditingShipment = null;
}

function handleUpdateShipment(event) {
    event.preventDefault();

    if (currentEditingShipment !== null) {
        const newStatus = document.getElementById('modal-status').value;
        const notes = document.getElementById('modal-notes').value;

        shipments[currentEditingShipment].status = newStatus;
        trackingDatabase[shipments[currentEditingShipment].tracking].status = newStatus;

        alert(`Shipment status updated to "${newStatus}"${notes ? '\nNotes: ' + notes : ''}`);

        populateShipmentsTable();
        closeModal();
    }
}

function deleteShipment(index) {
    if (confirm('Are you sure you want to delete this shipment?')) {
        const trackingNumber = shipments[index].tracking;
        delete trackingDatabase[trackingNumber];
        shipments.splice(index, 1);

        alert('Shipment deleted successfully!');
        populateShipmentsTable();
    }
}

/* ==================== CONTACT FORM ==================== */

function handleContactForm(event) {
    event.preventDefault();

    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value;

    // In a real application, this would send to a backend
    alert(`Thank you, ${name}! We've received your message and will respond to ${email} within 24 hours.`);

    // Reset form
    document.getElementById('contact-form').reset();
}

/* ==================== FAQ TOGGLE ==================== */

function toggleFAQ(button) {
    const answer = button.nextElementSibling;

    // Close all other FAQs
    document.querySelectorAll('.faq-answer').forEach(item => {
        if (item !== answer) {
            item.classList.add('hidden');
        }
    });

    document.querySelectorAll('.faq-question').forEach(item => {
        if (item !== button) {
            item.classList.remove('active');
        }
    });

    // Toggle current FAQ
    answer.classList.toggle('hidden');
    button.classList.toggle('active');
}


/* ==================== INITIALIZATION ==================== */

document.addEventListener('DOMContentLoaded', function() {
    showPage('home-page');
});