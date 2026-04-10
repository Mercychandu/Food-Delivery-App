// Global variables
let currentOrderId = null;
let updateInterval = null;

// Update cart count
function updateCartCount() {
    fetch('/api/cart-count')
        .then(response => response.json())
        .then(data => {
            const cartCountElements = document.querySelectorAll('#cartCount, .cart-count');
            cartCountElements.forEach(el => {
                if (el) el.textContent = data.count;
            });
        })
        .catch(error => console.error('Error updating cart count:', error));
}

// Add to cart with AJAX
function addToCart(itemId, quantity = 1) {
    fetch(`/add-to-cart/${itemId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: `quantity=${quantity}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showToast(data.message, 'success');
            updateCartCount();
        }
    })
    .catch(error => console.error('Error:', error));
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Format price
function formatPrice(price) {
    return `₹${price.toFixed(2)}`;
}

// Calculate total
function calculateTotal(items) {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Validate phone number
function validatePhone(phone) {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
}

// Validate pincode
function validatePincode(pincode) {
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    return pincodeRegex.test(pincode);
}

// Get current location
function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject('Geolocation is not supported by your browser');
        } else {
            navigator.geolocation.getCurrentPosition(
                position => resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }),
                error => reject(error.message)
            );
        }
    });
}

// Track order
function trackOrder(orderId) {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    
    currentOrderId = orderId;
    updateOrderStatus();
    
    updateInterval = setInterval(updateOrderStatus, 5000);
}

function updateOrderStatus() {
    if (!currentOrderId) return;
    
    fetch(`/api/order-status/${currentOrderId}`)
        .then(response => response.json())
        .then(data => {
            updateStatusUI(data.status);
        })
        .catch(error => console.error('Error:', error));
}

function updateStatusUI(status) {
    const statusElements = document.querySelectorAll('.status-step');
    statusElements.forEach(el => {
        el.classList.remove('active', 'completed');
        
        if (el.dataset.status === status) {
            el.classList.add('active');
        } else if (isStatusCompleted(el.dataset.status, status)) {
            el.classList.add('completed');
        }
    });
}

function isStatusCompleted(stepStatus, currentStatus) {
    const order = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];
    const stepIndex = order.indexOf(stepStatus);
    const currentIndex = order.indexOf(currentStatus);
    return stepIndex < currentIndex;
}

// Load nearby restaurants
async function loadNearbyRestaurants() {
    try {
        const location = await getCurrentLocation();
        const response = await fetch(`/api/restaurants/nearby?lat=${location.lat}&lng=${location.lng}`);
        const restaurants = await response.json();
        return restaurants;
    } catch (error) {
        console.error('Error loading nearby restaurants:', error);
        return [];
    }
}

// Search with debounce
let searchTimeout;
function debouncedSearch(searchTerm, callback) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        callback(searchTerm);
    }, 500);
}

// Add to cart with animation
function addToCartWithAnimation(button, itemName) {
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    
    // Get item ID from button data attribute
    const itemId = button.dataset.itemId;
    
    fetch(`/add-to-cart/${itemId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: 'quantity=1'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showToast(`${itemName} added to cart!`, 'success');
            updateCartCount();
            
            // Animation
            const cartIcon = document.querySelector('.fa-shopping-cart');
            cartIcon.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartIcon.style.transform = 'scale(1)';
            }, 300);
        } else {
            showToast('Failed to add item', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showToast('Error adding to cart', 'error');
    })
    .finally(() => {
        button.disabled = false;
        button.innerHTML = 'Add to Cart 🛒';
    });
}

// Initialize tooltips
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    // Add animation to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (!this.classList.contains('no-ripple')) {
                const ripple = document.createElement('span');
                ripple.classList.add('ripple');
                this.appendChild(ripple);
                
                const x = e.clientX - e.target.offsetLeft;
                const y = e.clientY - e.target.offsetTop;
                ripple.style.left = `${x}px`;
                ripple.style.top = `${y}px`;
                
                setTimeout(() => ripple.remove(), 600);
            }
        });
    });
});

// Add ripple effect styles
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background-color: rgba(255, 255, 255, 0.6);
        width: 100px;
        height: 100px;
        margin-top: -50px;
        margin-left: -50px;
        animation: ripple 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple {
        0% {
            transform: scale(0);
            opacity: 0.5;
        }
        100% {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .toast-notification {
        position: fixed;
        top: 80px;
        right: 20px;
        z-index: 9999;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    }
    
    .toast-notification.show {
        transform: translateX(0);
    }
    
    .toast-content {
        background: white;
        border-radius: 8px;
        padding: 12px 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .toast-success {
        border-left: 4px solid #28a745;
    }
    
    .toast-error {
        border-left: 4px solid #dc3545;
    }
    
    .toast-success i {
        color: #28a745;
    }
    
    .toast-error i {
        color: #dc3545;
    }
`;
document.head.appendChild(rippleStyle);