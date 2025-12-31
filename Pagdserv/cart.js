// Shopping Cart System
let cart = [];

// Load cart from localStorage
function loadCart() {
    const saved = localStorage.getItem('osrs_cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('osrs_cart', JSON.stringify(cart));
}

// Add item to cart
function addToCart(skill, method, pricePerMillion) {
    // Check if item already exists
    const existingItem = cart.find(item => 
        item.skill === skill && item.method === method
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            skill: skill,
            method: method,
            pricePerMillion: pricePerMillion,
            quantity: 1,
            id: Date.now() + Math.random()
        });
    }

    saveCart();
    updateCartUI();

    // Pulse the cart count briefly to draw attention
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
        cartCountEl.classList.add('bump');
        setTimeout(() => cartCountEl.classList.remove('bump'), 600);
    }

    showAddedNotification(skill, method);
}

// Remove item from cart
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

// Update item quantity
function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Calculate total
function calculateTotal() {
    return cart.reduce((total, item) => {
        return total + (item.pricePerMillion * item.quantity);
    }, 0);
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    // Update count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'flex' : 'none';

    // Update items display
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart-placeholder">
                <div class="empty-cart-icon">🛒</div>
                <p class="empty-cart">Your cart is empty</p>
                <p class="small-note mt-1">
                    Start adding skills or services to your cart!
                </p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.skill}</h4>
                    <p>${item.method}</p>
                    <span class="cart-item-price">${item.pricePerMillion}/1M XP</span>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button onclick="updateQuantity(${item.id}, -1)" class="qty-btn" aria-label="Decrease quantity for ${item.skill} ${item.method}">−</button>
                        <span class="quantity">${item.quantity}M XP</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="qty-btn" aria-label="Increase quantity for ${item.skill} ${item.method}">+</button>
                    </div>
                    <div class="cart-item-total">${(item.pricePerMillion * item.quantity).toFixed(2)}</div>
                    <button onclick="removeFromCart(${item.id})" class="remove-btn" aria-label="Remove ${item.skill} ${item.method}">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    // Update total
    const total = calculateTotal();
    cartTotal.textContent = `${total.toFixed(2)}`;
}

// Toggle cart sidebar with aria and focus management
function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    const cartBtn = document.querySelector('.cart-button');

    const isActive = !sidebar.classList.contains('active');
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');

    // aria-hidden states
    sidebar.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    overlay.setAttribute('aria-hidden', isActive ? 'false' : 'true');

    document.body.style.overflow = isActive ? 'hidden' : '';
    // Add class to body so UI like floating buttons can react (hide while cart is open)
    document.body.classList.toggle('cart-open', isActive);

    // Move focus to close button when opening, and return to cart button when closing
    if (isActive) {
        const closeBtn = sidebar.querySelector('.close-cart');
        if (closeBtn) closeBtn.focus();
    } else {
        if (cartBtn) cartBtn.focus();
    }
}

// Show notification when item added
function showAddedNotification(skill, method) {
    const notification = document.createElement('div');
    notification.className = 'add-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">✓</span>
            <div>
                <strong>Added to cart!</strong><br>
                <small>${skill} - ${method}</small>
            </div>
        </div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 400);
    }, 2500);
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const total = calculateTotal();
    let message = '🛒 OSRS Service Order\n\n';
    message += '━━━━━━━━━━━━━━━━━\n\n';
    
    cart.forEach(item => {
        message += `📋 ${item.skill}\n`;
        message += `   Method: ${item.method}\n`;
        message += `   Amount: ${item.quantity}M XP\n`;
        message += `   Price: $${(item.pricePerMillion * item.quantity).toFixed(2)}\n\n`;
    });
    
    message += '━━━━━━━━━━━━━━━━━\n';
    message += `💰 Total: $${total.toFixed(2)}\n\n`;
    message += 'Ready to place your order on Discord!';

    // Copy to clipboard
    navigator.clipboard.writeText(message).then(() => {
        alert('Order details copied to clipboard!\n\nJoin our Discord to complete your order:\nhttps://discord.gg/TU_LINK_AQUI');
        
        // Optional: Open Discord
        // window.open('https://discord.gg/TU_LINK_AQUI', '_blank');
    });
}

// Filter skills by category
function filterSkills(category) {
    const sections = document.querySelectorAll('[data-category]');
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (category === 'all') {
        sections.forEach(section => section.style.display = 'block');
    } else {
        sections.forEach(section => {
            section.style.display = section.dataset.category === category ? 'block' : 'none';
        });
    }
}

// Mobile menu toggle - delegate to central implementation if available
function toggleMobileMenu() {
    if (typeof window.toggleMobileMenuInternal === 'function') {
        return window.toggleMobileMenuInternal();
    }
    const nav = document.querySelector('.nav');
    const btn = document.querySelector('.mobile-menu-btn');
    if (nav) nav.classList.toggle('active');
    if (btn) btn.classList.toggle('active');
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    
    // Close cart when clicking outside
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('cartSidebar');
        const cartButton = document.querySelector('.cart-button');
        
        if (sidebar.classList.contains('active') && 
            !sidebar.contains(e.target) && 
            !cartButton.contains(e.target)) {
            toggleCart();
        }
    });
});