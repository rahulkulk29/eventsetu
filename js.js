// File: assets/js/api.js
// API service for communicating with the backend

const API_URL = '/api'; // Change this to your Firebase Functions URL if needed

// Helper for making authenticated requests
const makeAuthenticatedRequest = async (url, method = 'GET', data = null) => {
  // Get auth token from localStorage
  const authToken = localStorage.getItem('authToken');
  
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };
  
  // Add auth header if token exists
  if (authToken) {
    options.headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  // Add request body for POST/PUT methods
  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }
  
  // Make the request
  const response = await fetch(`${API_URL}${url}`, options);
  
  // Handle auth errors
  if (response.status === 401) {
    // Clear auth data and redirect to login
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    window.location.href = '/login.html';
    return null;
  }
  
  // Parse and return JSON response
  const responseData = await response.json();
  
  if (!response.ok) {
    throw new Error(responseData.error || 'Something went wrong');
  }
  
  return responseData;
};

// Events API
const eventsApi = {
  // Get all events with filters
  getEvents: async (filters = {}, page = 1, limit = 10) => {
    // Build query string from filters
    const queryParams = new URLSearchParams();
    
    // Add pagination params
    queryParams.append('page', page);
    queryParams.append('limit', limit);
    
    // Add filters
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        queryParams.append(key, filters[key]);
      }
    });
    
    return makeAuthenticatedRequest(`/events?${queryParams.toString()}`);
  },
  
  // Get a single event by ID
  getEvent: async (eventId) => {
    return makeAuthenticatedRequest(`/events/${eventId}`);
  },
  
  // Create a new event (admin only)
  createEvent: async (eventData) => {
    return makeAuthenticatedRequest('/events', 'POST', eventData);
  },
  
  // Update an event (admin only)
  updateEvent: async (eventId, eventData) => {
    return makeAuthenticatedRequest(`/events/${eventId}`, 'PUT', eventData);
  },
  
  // Delete an event (admin only)
  deleteEvent: async (eventId) => {
    return makeAuthenticatedRequest(`/events/${eventId}`, 'DELETE');
  }
};

// Saved Events API
const savedEventsApi = {
  // Get user's saved events
  getSavedEvents: async (page = 1, limit = 10) => {
    return makeAuthenticatedRequest(`/saved-events?page=${page}&limit=${limit}`);
  },
  
  // Save an event
  saveEvent: async (eventId) => {
    return makeAuthenticatedRequest('/saved-events', 'POST', { eventId });
  },
  
  // Remove a saved event
  removeSavedEvent: async (savedEventId) => {
    return makeAuthenticatedRequest(`/saved-events/${savedEventId}`, 'DELETE');
  }
};

// User Preferences API
const userPreferencesApi = {
  // Get user preferences
  getUserPreferences: async () => {
    return makeAuthenticatedRequest('/user-preferences');
  },
  
  // Update user preferences
  updateUserPreferences: async (preferences) => {
    return makeAuthenticatedRequest('/user-preferences', 'POST', preferences);
  }
};

// Submissions API
const submissionsApi = {
  // Create a submission
  createSubmission: async (eventId, submissionData) => {
    return makeAuthenticatedRequest('/submissions', 'POST', { eventId, submissionData });
  },
  
  // Get user submissions
  getUserSubmissions: async (page = 1, limit = 10) => {
    return makeAuthenticatedRequest(`/submissions?page=${page}&limit=${limit}`);
  },
  
  // Get a single submission
  getSubmission: async (submissionId) => {
    return makeAuthenticatedRequest(`/submissions/${submissionId}`);
  }
};

// File: assets/js/auth.js
// Authentication handling with Firebase

// Initialize Firebase (replace with your Firebase config)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get auth and firestore instances
const auth = firebase.auth();
const db = firebase.firestore();

// Auth state change listener
auth.onAuthStateChanged(async (user) => {
  if (user) {
    // User is signed in
    const token = await user.getIdToken();
    localStorage.setItem('authToken', token);
    
    // Get user data from Firestore
    try {
      const userDoc = await db.collection('users').doc(user.uid).get();
      
      if (userDoc.exists) {
        const userData = {
          uid: user.uid,
          displayName: userDoc.data().displayName || user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          role: userDoc.data().role || 'user'
        };
        
        // Save user data to localStorage
        localStorage.setItem('userData', JSON.stringify(userData));
        
        // Update UI based on auth state
        updateUIForAuthenticatedUser(userData);
      }
    } catch (error) {
      console.error('Error getting user data:', error);
    }
  } else {
    // User is signed out
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    
    // Update UI based on auth state
    updateUIForUnauthenticatedUser();
  }
});

// Helper to update UI when user is authenticated
function updateUIForAuthenticatedUser(userData) {
  // Update nav elements
  const authLinks = document.querySelectorAll('.auth-required');
  const noAuthLinks = document.querySelectorAll('.no-auth-required');
  const adminLinks = document.querySelectorAll('.admin-required');
  const userNameElements = document.querySelectorAll('.user-name');
  
  // Show auth-required elements
  authLinks.forEach(el => el.style.display = 'block');
  
  // Hide no-auth-required elements
  noAuthLinks.forEach(el => el.style.display = 'none');
  
  // Show/hide admin elements based on role
  adminLinks.forEach(el => {
    el.style.display = userData.role === 'admin' ? 'block' : 'none';
  });
  
  // Update user name displays
  userNameElements.forEach(el => {
    el.textContent = userData.displayName || 'User';
  });
  
  // If on a protected page and there's a page-specific handler
  if (typeof onPageAuthReady === 'function') {
    onPageAuthReady(userData);
  }
}

// Helper to update UI when user is not authenticated
function updateUIForUnauthenticatedUser() {
  // Update nav elements
  const authLinks = document.querySelectorAll('.auth-required');
  const noAuthLinks = document.querySelectorAll('.no-auth-required');
  const adminLinks = document.querySelectorAll('.admin-required');
  
  // Hide auth-required elements
  authLinks.forEach(el => el.style.display = 'none');
  
  // Show no-auth-required elements
  noAuthLinks.forEach(el => el.style.display = 'block');
  
  // Hide admin elements
  adminLinks.forEach(el => el.style.display = 'none');
  
  // If on a protected page, redirect to login
  const requiresAuth = document.body.dataset.requiresAuth === 'true';
  if (requiresAuth) {
    window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
  }
}

// Register with email and password
async function registerWithEmail(email, password, displayName) {
  try {
    // Create user in Firebase Auth
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Update user profile
    await user.updateProfile({
      displayName: displayName
    });
    
    // Save additional user data to Firestore
    await db.collection('users').doc(user.uid).set({
      displayName,
      email,
      role: 'user',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      lastLogin: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    return user;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
}

// Login with email and password
async function loginWithEmail(email, password) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    
    // Update last login time
    await db.collection('users').doc(userCredential.user.uid).update({
      lastLogin: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    return userCredential.user;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
}

// Login with Google
async function loginWithGoogle() {
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    const userCredential = await auth.signInWithPopup(provider);
    const user = userCredential.user;
    
    // Check if user already exists in Firestore
    const userDoc = await db.collection('users').doc(user.uid).get();
    
    if (!userDoc.exists) {
      // Create new user document
      await db.collection('users').doc(user.uid).set({
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        role: 'user',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        lastLogin: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else {
      // Update last login time
      await db.collection('users').doc(user.uid).update({
        lastLogin: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
    
    return user;
  } catch (error) {
    console.error('Error logging in with Google:', error);
    throw error;
  }
}

// Logout
async function logout() {
  try {
    await auth.signOut();
    window.location.href = '/index.html';
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
}

// Password reset
async function resetPassword(email) {
  try {
    await auth.sendPasswordResetEmail(email);
  } catch (error) {
    console.error('Error resetting password:', error);
    throw error;
  }
}

// Check if user is admin
function isUserAdmin() {
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  return userData.role === 'admin';
}

// File: assets/js/events.js
// Event listing and filtering functionality

// Elements
let eventListElement;
let paginationElement;
let filterFormElement;
let loadingIndicator;
let noEventsMessage;

// State
let currentPage = 1;
let currentFilters = {};
let totalPages = 1;
let pageSize = 10;

// Initialize events page
function initEventsPage() {
  // Get DOM elements
  eventListElement = document.getElementById('event-list');
  paginationElement = document.getElementById('pagination');
  filterFormElement = document.getElementById('filter-form');
  loadingIndicator = document.getElementById('loading-indicator');
  noEventsMessage = document.getElementById('no-events-message');
  
  // Set up event listeners
  if (filterFormElement) {
    filterFormElement.addEventListener('submit', handleFilterSubmit);
    
    // Handle reset filters button
    const resetButton = document.getElementById('reset-filters');
    if (resetButton) {
      resetButton.addEventListener('click', resetFilters);
    }
  }
  
  // Load events
  loadEvents();
}

// Load events based on current filters and pagination
async function loadEvents() {
  try {
    // Show loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'block';
    if (eventListElement) eventListElement.style.display = 'none';
    if (noEventsMessage) noEventsMessage.style.display = 'none';
    
    // Get events from API
    const result = await eventsApi.getEvents(currentFilters, currentPage, pageSize);
    const { events, pagination } = result;
    
    // Update pagination state
    totalPages = pagination.totalPages;
    
    // Render events
    renderEvents(events);
    
    // Render pagination
    renderPagination();
    
    // Show no events message if needed
    if (events.length === 0) {
      if (noEventsMessage) noEventsMessage.style.display = 'block';
    }
  } catch (error) {
    console.error('Error loading events:', error);
    showErrorMessage('Failed to load events. Please try again later.');
  } finally {
    // Hide loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'none';
    if (eventListElement) eventListElement.style.display = 'grid';
  }
}

// Render events to the DOM
function renderEvents(events) {
  if (!eventListElement) return;
  
  // Clear existing events
  eventListElement.innerHTML = '';
  
  // Add each event card
  events.forEach(event => {
    const eventCard = createEventCard(event);
    eventListElement.appendChild(eventCard);
  });
}

// Create event card element
function createEventCard(event) {
  // Create card element
  const card = document.createElement('div');
  card.className = 'event-card';
  card.dataset.eventId = event.id;
  
  // Format dates
  const startDate = new Date(event.startDate).toLocaleDateString();
  const endDate = new Date(event.endDate).toLocaleDateString();
  
  // Build card HTML
  card.innerHTML = `
    <div class="event-image">
      <img src="${event.imageUrl || '/assets/images/default-event.jpg'}" alt="${event.title}">
      <div class="event-category">${event.category}</div>
    </div>
    <div class="event-content">
      <h3 class="event-title">${event.title}</h3>
      <p class="event-host">${event.hostingCollege} (${event.hostingTier})</p>
      <div class="event-details">
        <div class="event-date">
          <i class="fa fa-calendar"></i> ${startDate} ${startDate !== endDate ? ' - ' + endDate : ''}
        </div>
        <div class="event-mode">
          <i class="fa fa-${event.mode.toLowerCase() === 'online' ? 'globe' : 'map-marker'}"></i> ${event.mode}
        </div>
      </div>
      <div class="event-actions">
        <a href="/event-details.html?id=${event.id}" class="btn btn-primary">View Details</a>
        <button class="btn btn-outline save-event" data-event-id="${event.id}">
          <i class="fa fa-bookmark"></i> Save
        </button>
      </div>
    </div>
  `;
  
  // Add event listener for save button
  const saveButton = card.querySelector('.save-event');
  if (saveButton) {
    saveButton.addEventListener('click', (e) => {
      e.preventDefault();
      saveEvent(event.id);
    });
  }
  
  return card;
}

// Handle filter form submission
function handleFilterSubmit(e) {
  e.preventDefault();
  
  // Get form data
  const formData = new FormData(filterFormElement);
  
  // Build filters object
  const filters = {};
  for (const [key, value] of formData.entries()) {
    if (value) filters[key] = value;
  }
  
  // Update current filters and reset to page 1
  currentFilters = filters;
  currentPage = 1;
  
  // Load events with new filters
  loadEvents();
}

// Reset filters
function resetFilters() {
  if (filterFormElement) {
    filterFormElement.reset();
    currentFilters = {};
    currentPage = 1;
    loadEvents();
  }
}

// Render pagination controls
function renderPagination() {
  if (!paginationElement) return;
  
  // Clear existing pagination
  paginationElement.innerHTML = '';
  
  // Don't show pagination if only one page
  if (totalPages <= 1) return;
  
  // Create pagination elements
  const paginationList = document.createElement('ul');
  paginationList.className = 'pagination';
  
  // Previous button
  const prevButton = document.createElement('li');
  prevButton.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
  prevButton.innerHTML = `<a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>`;
  
  // Next button
  const nextButton = document.createElement('li');
  nextButton.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
  nextButton.innerHTML = `<a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>`;
  
  // Add to pagination list
  paginationList.appendChild(prevButton);
  
  // Page numbers
  const maxPages = 5; // Maximum number of page links to show
  const startPage = Math.max(1, currentPage - Math.floor(maxPages / 2));
  const endPage = Math.min(totalPages, startPage + maxPages - 1);
  
  for (let i = startPage; i <= endPage; i++) {
    const pageButton = document.createElement('li');
    pageButton.className = `page-item ${i === currentPage ? 'active' : ''}`;
    pageButton.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
    paginationList.appendChild(pageButton);
  }
  
  paginationList.appendChild(nextButton);
  paginationElement.appendChild(paginationList);
  
  // Add event listeners for pagination
  paginationList.addEventListener('click', handlePaginationClick);
}

// Handle pagination clicks
function handlePaginationClick(e) {
  e.preventDefault();
  
  // Get clicked page
  const pageLink = e.target.closest('.page-link');
  if (!pageLink) return;
  
  const page = parseInt(pageLink.dataset.page);
  
  // Check if valid page and not current page
  if (!isNaN(page) && page >= 1 && page <= totalPages && page !== currentPage) {
    currentPage = page;
    loadEvents();
    
    // Scroll to top of events
    eventListElement.scrollIntoView({ behavior: 'smooth' });
  }
}

// Save event for current user
async function saveEvent(eventId) {
  try {
    // Check if user is logged in
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      // Redirect to login
      window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    
    // Save event
    await savedEventsApi.saveEvent(eventId);
    
    // Show success message
    showSuccessMessage('Event saved successfully!');
    
    // Update button to show saved state
    const saveButton = document.querySelector(`.save-event[data-event-id="${eventId}"]`);
    if (saveButton) {
      saveButton.innerHTML = '<i class="fa fa-check"></i> Saved';
      saveButton.disabled = true;
    }
  } catch (error) {
    console.error('Error saving event:', error);
    showErrorMessage('Failed to save event. Please try again later.');
  }
}

// Show success message
function showSuccessMessage(message) {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'toast toast-success';
  toast.textContent = message;
  
  // Add to document
  document.body.appendChild(toast);
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('toast-fadeout');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

// Show error message
function showErrorMessage(message) {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'toast toast-error';
  toast.textContent = message;
  
  // Add to document
  document.body.appendChild(toast);
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('toast-fadeout');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

// Document ready
document.addEventListener('DOMContentLoaded', function() {
  // Initialize page based on current URL
  const path = window.location.pathname;
  
  if (path === '/events.html') {
    initEventsPage();
  } else if (path === '/event-details.html') {
    initEventDetailsPage();
  } else if (path === '/login.html') {
    initLoginPage();
  } else if (path === '/register.html') {
    initRegisterPage();
  } else if (path === '/saved-events.html') {
    initSavedEventsPage();
  } else if (path === '/profile.html') {
    initProfilePage();
  }
});

// File: assets/js/event-details.js
// Event details page functionality

// Initialize event details page
function initEventDetailsPage() {
  // Get event ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('id');
  
  if (!eventId) {
    // Redirect to events page if no ID provided
    window.location.href = '/events.html';
    return;
  }
  
  // Load event details
  loadEventDetails(eventId);
}

// Load event details
async function loadEventDetails(eventId) {
  // Get DOM elements
  const eventContainer = document.getElementById('event-details');
  const loadingIndicator = document.getElementById('loading-indicator');
  
  try {
    // Show loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'block';
    if (eventContainer) eventContainer.style.display = 'none';
    
    // Get event details from API
    const event = await eventsApi.getEvent(eventId);
    
    // Render event details
    renderEventDetails(event);
    
    // Update page title
    document.title = `${event.title} - EventSetu`;
  } catch (error) {
    console.error('Error loading event details:', error);
    showErrorMessage('Failed to load event details. Please try again later.');
  } finally {
    // Hide loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'none';
    if (eventContainer) eventContainer.style.display = 'block';
  }
}

// Render event details
function renderEventDetails(event) {
  const eventContainer = document.getElementById('event-details');
  if (!eventContainer) return;
  
  // Format dates
  const startDate = new Date(event.startDate).toLocaleDateString();
  const endDate = new Date(event.endDate).toLocaleDateString();
  const registrationDeadline = event.registrationDeadline 
    ? new Date(event.registrationDeadline).toLocaleDateString()
    : 'Not specified';
  
  // Build HTML
  eventContainer.innerHTML = `
    <div class="event-header">
      <h1>${event.title}</h1>
      <div class="event-meta">
        <span class="category">${event.category}</span>
        <span class="mode">${event.mode}</span>
        <span class="host">${event.hostingCollege} (${event.hostingTier})</span>
      </div>
    </div>
    
    <div class="event-body">
      <div class="event-image">
        <img src="${event.imageUrl || '/assets/images/default-event.jpg'}" alt="${event.title}">
      </div>
      
      <div class="event-info">
        <div class="info-section">
          <h2>Event Details</h2>
          <p>${event.description}</p>
        </div>
        
        <div class="info-section">
          <h2>Date & Time</h2>
          <p>
            <strong>Start Date:</strong> ${startDate}<br>
            <strong>End Date:</strong> ${endDate}<br>
            <strong>Registration Deadline:</strong> ${registrationDeadline}
          </p>
        </div>
        
        <div class="info-section">
          <h2>Eligibility</h2>
          <p>${event.eligibility ? event.eligibility.join(', ') : 'Open to all'}</p>
        </div>
        
        ${event.location ? `
        <div class="info-section">
          <h2>Location</h2>
          <p>
            ${event.location.address ? event.location.address + '<br>' : ''}
            ${event.location.city ? event.location.city + ', ' : ''}
            ${event.location.state ? event.location.state + ' ' : ''}
            ${event.location.postalCode ? event.location.postalCode : ''}
          </p>
        </div>
        ` : ''}
        
        <div class="event-actions">
          ${event.registrationUrl ? `
            <a href="${event.registrationUrl}" target="_blank" class="btn btn-primary">
              Register Now
            </a>
          ` : ''}
          
          <button id="save-event-btn" class="btn btn-outline" data-event-id="${event.id}">
            <i class="fa fa-bookmark"></i> Save Event
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Add event listener for save button
  const saveButton = document.getElementById('save-event-btn');
  if (saveButton) {
    saveButton.addEventListener('click', () => saveEvent(event.id));
    
    // Check if event is already saved
    checkIfEventSaved(event.id);
  }
}

// Check if event is already saved by the user
async function checkIfEventSaved(eventId) {
  // Check if user is logged in
  const authToken = localStorage.getItem('authToken');
  if (!authToken) return;
  
  try {
    // Get saved events
    const result = await savedEventsApi.getSavedEvents();
    const savedEvents = result.savedEvents || [];
    
    // Check if current event is saved
    const isSaved = savedEvents.some(item => item.event.id === eventId);
    
    // Update save button if saved
    if (isSaved) {
      const saveButton = document.getElementById('save-event-btn');
      if (saveButton) {
        saveButton.innerHTML = '<i class="fa fa-check"></i> Saved';
        saveButton.disabled = true;
      }
    }
  } catch (error) {
    console.error('Error checking if event is saved:', error);
  }
}