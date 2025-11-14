// API Configuration - UPDATED
const API_BASE_URL = 'http://localhost:3000/api';

console.log(' School Event Noticeboard Loading...');

// test connection on load
async function testBackendConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        console.log('✅ Backend connection:', data.message);
        return true;
    } catch (error) {
        console.error('❌ Backend connection failed:', error);
        return false;
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log(' DOM Loaded - Initializing app...');
    initializeApp();
});

async function initializeApp() {
    console.log(' Setting up application...');
    await testBackendConnection(); // Test connection on startup
    setupNavigation();
    setupEventListeners();
    loadEvents();
}

// Navigation
function setupNavigation() {
    console.log(' Setting up navigation...');
    
    // Show events section by default
    showSection('events');
    
    // Setup nav links
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Check if it's an external link (contains .html)
            if (href.includes('.html')) {
                // Allow normal navigation for external links
                return true;
            }
            
            // Prevent default only for internal section links
            e.preventDefault();
            const targetSection = href.substring(1);
            console.log('📱 Navigating to:', targetSection);
            showSection(targetSection);
            
            // Load data for specific sections
            if (targetSection === 'manage') {
                loadManagementEvents();
            } else if (targetSection === 'events') {
                loadEvents();
            }
        });
    });
}

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('main section').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        console.log(' Showing section:', sectionId);
    }
}

// Event listeners
function setupEventListeners() {
    const eventForm = document.getElementById('eventForm');
    const cancelBtn = document.getElementById('cancelBtn');
    
    if (eventForm) {
        eventForm.addEventListener('submit', handleFormSubmit);
        console.log(' Form event listener added');
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', resetForm);
    }
}

// Load and display events on page load
async function loadEvents() {
    console.log(' Loading events for main view...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/notices`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            console.log(' Events loaded successfully:', data.data.length, 'events');
            displayEvents(data.data);
        } else {
            throw new Error(data.message || 'Failed to load events');
        }
    } catch (error) {
        console.error(' Error loading events:', error);
        displayError('Failed to load events. Make sure the backend server is running on port 3000.');
    }
}

// Display events in the main events section
function displayEvents(events) {
    const container = document.getElementById('events-container');
    if (!container) {
        console.error(' Events container not found');
        return;
    }
    
    console.log(' Displaying events in main view...');
    
    if (!events || events.length === 0) {
        container.innerHTML = `
            <div class="event-card">
                <h3>No Events Found</h3>
                <p>There are no events scheduled yet. Check back later or add a new event!</p>
            </div>
        `;
        return;
    }
    
    // Create event cards HTML
    const eventsHTML = events.map(event => `
        <div class="event-card" data-id="${event.id}">
            <h3>${escapeHtml(event.event_title)}</h3>
            <div class="event-meta">
                <strong>Date:</strong> ${formatDate(event.event_date)}<br>
                <strong>Time:</strong> ${event.event_time}<br>
                <strong>Venue:</strong> ${escapeHtml(event.event_venue)}<br>
                <strong>Category:</strong> <span class="category-tag">${capitalizeFirst(event.event_category)}</span>
            </div>
            <p>${escapeHtml(event.event_description || 'No description provided.')}</p>
            <div class="event-date-badge">
                ${getDateBadge(event.event_date)}
            </div>
        </div>
    `).join('');
    
    container.innerHTML = eventsHTML;
    console.log(' Events displayed in main view:', events.length, 'events');
}

// Load events for management view
async function loadManagementEvents() {
    console.log(' Loading events for management view...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/notices`);
        const data = await response.json();
        
        if (data.success) {
            displayManagementEvents(data.data);
        }
    } catch (error) {
        console.error(' Error loading management events:', error);
    }
}

// Display events in management view with edit/delete buttons
function displayManagementEvents(events) {
    const container = document.getElementById('manage-events-container');
    if (!container) return;
    
    if (!events || events.length === 0) {
        container.innerHTML = `
            <div class="event-card">
                <h3>No Events to Manage</h3>
                <p>There are no events to manage. Add some events using the "Add New Event" tab!</p>
            </div>
        `;
        return;
    }
    
    const managementHTML = events.map(event => `
        <div class="event-card" data-id="${event.id}">
            <h3>${escapeHtml(event.event_title)}</h3>
            <div class="event-meta">
                <strong>Date:</strong> ${formatDate(event.event_date)}<br>
                <strong>Time:</strong> ${event.event_time}<br>
                <strong>Venue:</strong> ${escapeHtml(event.event_venue)}<br>
                <strong>Category:</strong> ${capitalizeFirst(event.event_category)}<br>
                <strong>ID:</strong> ${event.id}
            </div>
            <p>${escapeHtml(event.event_description || 'No description provided.')}</p>
            <div class="event-actions">
                <button class="btn btn-edit" onclick="editEvent(${event.id})">Edit</button>
                <button class="btn btn-delete" onclick="deleteEventConfirm(${event.id})">Delete</button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = managementHTML;
    console.log(' Events displayed in management view:', events.length, 'events');
}

// Form handling
async function handleFormSubmit(e) {
    e.preventDefault();
    console.log(' Handling form submission...');
    
    const formData = new FormData(e.target);
    const eventData = {
        event_title: formData.get('eventTitle'),
        event_description: formData.get('eventDescription'),
        event_date: formData.get('eventDate'),
        event_time: formData.get('eventTime'),
        event_venue: formData.get('eventVenue'),
        event_category: formData.get('eventCategory')
    };
    
    const eventId = document.getElementById('eventId').value;
    
    try {
        let response;
        if (eventId) {
            // Update event
            response = await fetch(`${API_BASE_URL}/notices/${eventId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        } else {
            // Create event
            response = await fetch(`${API_BASE_URL}/notices`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        }
        
        const result = await response.json();
        
        if (result.success) {
            alert(eventId ? ' Event updated successfully!' : ' Event created successfully!');
            resetForm();
            loadEvents(); // Reload events after successful operation
            showSection('events');
        } else {
            throw new Error(result.message || 'Failed to save event');
        }
    } catch (error) {
        console.error(' Error saving event:', error);
        alert(' Failed to save event: ' + error.message);
    }
}

function resetForm() {
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    document.getElementById('cancelBtn').classList.add('hidden');
    
    const submitBtn = document.querySelector('#eventForm button[type="submit"]');
    if (submitBtn) {
        submitBtn.textContent = 'Save Event';
    }
}

// Global functions for buttons
window.editEvent = async function(id) {
    try {
        console.log(' Editing event:', id);
        const response = await fetch(`${API_BASE_URL}/notices/${id}`);
        const data = await response.json();
        
        if (data.success) {
            const event = data.data;
            
            // Fill form with event data
            document.getElementById('eventId').value = event.id;
            document.getElementById('eventTitle').value = event.event_title;
            document.getElementById('eventDescription').value = event.event_description || '';
            document.getElementById('eventDate').value = event.event_date;
            document.getElementById('eventTime').value = event.event_time;
            document.getElementById('eventVenue').value = event.event_venue;
            document.getElementById('eventCategory').value = event.event_category;
            
            // Update UI
            document.querySelector('#eventForm button[type="submit"]').textContent = 'Update Event';
            document.getElementById('cancelBtn').classList.remove('hidden');
            
            showSection('add-event');
        }
    } catch (error) {
        console.error('Error loading event for edit:', error);
        alert('Failed to load event for editing');
    }
};

window.deleteEventConfirm = async function(id) {
    if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
        try {
            const response = await fetch(`${API_BASE_URL}/notices/${id}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert(' Event deleted successfully!');
                loadEvents(); // Reload main events
                loadManagementEvents(); // Reload management view
            }
        } catch (error) {
            console.error('Error deleting event:', error);
            alert('Failed to delete event');
        }
    }
};

// Utility functions
// Format date as yyyy-mm-dd
function formatDate(dateString) {
    try {
        // Parse the date string
        const date = new Date(dateString);
        
        // Check if date is valid
        if (isNaN(date.getTime())) {
            console.warn('Invalid date:', dateString);
            return dateString; // Return original if invalid
        }
        
        // Format as yyyy-mm-dd
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        
        return `${year}-${month}-${day}`;
    } catch (error) {
        console.error('Error formatting date:', dateString, error);
        return dateString; // Return original string if error
    }
}

// Format time as HH:MM:SS
function formatTime(timeString) {
    try {
        // If it's already in HH:MM:SS format, return as is
        if (typeof timeString === 'string' && timeString.match(/^\d{2}:\d{2}:\d{2}$/)) {
            return timeString;
        }
        
        // If it's a date string with time, extract time part
        if (timeString.includes('T')) {
            const date = new Date(timeString);
            if (!isNaN(date.getTime())) {
                const hours = String(date.getHours()).padStart(2, '0');
                const minutes = String(date.getMinutes()).padStart(2, '0');
                const seconds = String(date.getSeconds()).padStart(2, '0');
                return `${hours}:${minutes}:${seconds}`;
            }
        }
        
        // Return original if we can't parse it
        return timeString;
    } catch (error) {
        console.error('Error formatting time:', timeString, error);
        return timeString;
    }
}

function capitalizeFirst(string) {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function getDateBadge(dateString) {
    try {
        // Parse the event date
        const eventDate = new Date(dateString);
        
        // Get current date (without time)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Create event date without time for accurate comparison
        const eventDateOnly = new Date(eventDate);
        eventDateOnly.setHours(0, 0, 0, 0);
        
        // Calculate difference in days
        const diffTime = eventDateOnly - today;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        console.log('Date Debug:', {
            eventDate: dateString,
            formattedEvent: eventDateOnly.toISOString(),
            today: today.toISOString(),
            diffDays: diffDays
        });
        
        if (diffDays < 0) {
            return '<span style="color: #999;">Past Event</span>';
        } else if (diffDays === 0) {
            return '<span style="color: #e74c3c; font-weight: bold;">Today!</span>';
        } else if (diffDays <= 7) {
            return `<span style="color: #e67e22;">In ${diffDays} day${diffDays !== 1 ? 's' : ''}</span>`;
        } else {
            return '<span style="color: #27ae60;">Upcoming</span>';
        }
    } catch (error) {
        console.error('Error calculating date badge:', dateString, error);
        return '<span style="color: #999;">Date Error</span>';
    }
}

function displayError(message) {
    const container = document.getElementById('events-container');
    if (container) {
        container.innerHTML = `
            <div class="event-card" style="border-left-color: #e74c3c;">
                <h3> Connection Issue</h3>
                <p>${message}</p>
                <div style="margin-top: 15px; padding: 15px; background: #f8d7da; border-radius: 5px;">
                    <strong>To fix this:</strong>
                    <ol style="text-align: left; margin: 10px 0; padding-left: 20px;">
                        <li>Open terminal/command prompt</li>
                        <li>Navigate to your project: <code>cd backend</code></li>
                        <li>Start the server: <code>node server.js</code></li>
                        <li>Wait for "Server running on http://localhost:3000"</li>
                        <li>Refresh this page</li>
                    </ol>
                    <p style="margin-top: 10px; font-size: 0.9em;">
                        <strong>Current backend URL:</strong> ${API_BASE_URL}
                    </p>
                </div>
            </div>
        `;
    }
}

console.log(' app.js loaded successfully - Ready to display events!');