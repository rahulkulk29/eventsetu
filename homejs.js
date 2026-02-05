// Initialize home page
function initHomePage() {
  // Load featured events
  loadFeaturedEvents();
}

// Load featured events
async function loadFeaturedEvents() {
  const featuredEventsContainer = document.getElementById('featured-events-list');
  if (!featuredEventsContainer) return;
  
  try {
    // Show loading indicator
    featuredEventsContainer.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i></div>';
    
    // Get featured events (using existing API with a featured filter)
    const result = await eventsApi.getEvents({ featured: true }, 1, 6);
    const events = result.events || [];
    
    // Check if we have events
    if (events.length === 0) {
      featuredEventsContainer.innerHTML = `
        <div class="no-content-message">
          <div class="message-icon">
            <i class="fas fa-calendar-times"></i>
          </div>
          <h3>No Featured Events</h3>
          <p>Check back soon for featured events or browse all events.</p>
        </div>
      `;
      return;
    }
    
    // Clear loading indicator
    featuredEventsContainer.innerHTML = '';
    
    // Render featured events
    events.forEach(event => {
      const eventCard = createEventCard(event);
      featuredEventsContainer.appendChild(eventCard);
    });
  } catch (error) {
    console.error('Error loading featured events:', error);
    featuredEventsContainer.innerHTML = `
      <div class="error-message">
        <div class="message-icon">
          <i class="fas fa-exclamation-circle"></i>
        </div>
        <h3>Oops! Something went wrong</h3>
        <p>We couldn't load the featured events. Please try again later.</p>
      </div>
    `;
  }
}

// Create event card element (reusing from events.js)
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

// Save event functionality (reusing from events.js)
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

// Initialize page when document is loaded
document.addEventListener('DOMContentLoaded', function() {
  initHomePage();
});