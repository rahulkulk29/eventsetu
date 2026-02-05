/**
 * EventSetu Header JavaScript
 * Author: EventSetu Team
 * Version: 1.0
 */

document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const searchToggle = document.querySelector('.search-toggle');
    const searchForm = document.querySelector('.search-form-container');
    const userToggle = document.querySelector('.user-toggle');
    const userDropdown = document.querySelector('.user-dropdown');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const logoutLink = document.querySelector('.logout-link');
    
    // Check if user is logged in (you can replace this with your actual auth check)
    const isLoggedIn = localStorage.getItem('eventsetu_user') ? true : false;
    
    // Update user menu based on login status
    function updateUserMenu() {
        const loggedInOnly = document.querySelectorAll('.user-dropdown-item:nth-child(3), .user-dropdown-item:nth-child(4), .user-dropdown-item:nth-child(5)');
        const loggedOutOnly = document.querySelectorAll('.user-dropdown-item:nth-child(1), .user-dropdown-item:nth-child(2)');
        
        loggedInOnly.forEach(item => {
            item.style.display = isLoggedIn ? 'block' : 'none';
        });
        
        loggedOutOnly.forEach(item => {
            item.style.display = isLoggedIn ? 'none' : 'block';
        });
    }
    
    // Toggle search form
    if (searchToggle) {
        searchToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            searchForm.classList.toggle('active');
            
            // Hide user dropdown if open
            if (userDropdown.classList.contains('active')) {
                userDropdown.classList.remove('active');
            }
        });
    }
    
    // Toggle user dropdown
    if (userToggle) {
        userToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
            
            // Hide search form if open
            if (searchForm.classList.contains('active')) {
                searchForm.classList.remove('active');
            }
        });
    }
    
    // Toggle mobile menu
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            mobileMenuToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });
    }
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchToggle.contains(e.target) && !searchForm.contains(e.target)) {
            searchForm.classList.remove('active');
        }
        
        if (!userToggle.contains(e.target) && !userDropdown.contains(e.target)) {
            userDropdown.classList.remove('active');
        }
    });
    
    // Handle logout
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Clear user data
            localStorage.removeItem('eventsetu_user');
            
            // Show logout confirmation
            showNotification('Logged out successfully!', 'success');
            
            // Redirect to home page or login page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }
    
    // Set active nav link based on current page
    function setActiveNavLink() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        // Desktop navigation
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active');
            }
        });
        
        // Mobile navigation
        const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
        mobileNavLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active');
            }
        });
    }
    
    // Notification function
    function showNotification(message, type = 'info') {
        // Check if notification container exists
        let container = document.querySelector('.notification-container');
        
        // Create container if it doesn't exist
        if (!container) {
            container = document.createElement('div');
            container.className = 'notification-container';
            document.body.appendChild(container);
            
            // Style the container
            container.style.position = 'fixed';
            container.style.top = '80px';
            container.style.right = '20px';
            container.style.zIndex = '9999';
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.backgroundColor = type === 'success' ? '#10b981' : 
                                            type === 'error' ? '#ef4444' : 
                                            type === 'warning' ? '#f59e0b' : '#4f46e5';
        notification.style.color = '#ffffff';
        notification.style.padding = '12px 16px';
        notification.style.borderRadius = '4px';
        notification.style.marginBottom = '10px';
        notification.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        notification.style.animation = 'fadeIn 0.3s ease';
        
        // Add notification to container
        container.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s ease';
            
            setTimeout(() => {
                container.removeChild(notification);
                
                // Remove container if empty
                if (container.children.length === 0) {
                    document.body.removeChild(container);
                }
            }, 300);
        }, 3000);
    }
    
    // Initialize
    updateUserMenu();
    setActiveNavLink();
    
    // Export header functions for external use
    window.EventSetuHeader = {
        updateUserMenu,
        showNotification
    };
});