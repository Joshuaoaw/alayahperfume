// Products Database
const products = [
    { id: 1, name: 'Alaya Aqua Bloom', price: 115.50, volume: '50 ml', image: 'AQUATIC SCENT.png', description: 'Fresh aquatic notes', category: 'aquatic' },
    { id: 2, name: 'Alaya Spice Vanilla', price: 125.00, volume: '50 ml', image: 'PERFUME2.png', description: 'Warm spice blend', category: 'spicy' },
    { id: 3, name: 'Alaya Green Tea Bloom', price: 110.30, volume: '50 ml', image: 'PERFUME 3.png', description: 'Refreshing green tea', category: 'fresh' },
    { id: 4, name: 'Alaya Berry Blossom', price: 118.75, volume: '50 ml', image: 'PERFUME4.png', description: 'Sweet berry notes', category: 'fruity' },
    { id: 5, name: 'Alaya Midnight Jasmine', price: 135.99, volume: '50 ml', image: 'PERFUME 5.png', description: 'Intoxicating jasmine', category: 'floral' },
];

// Cart and User State
let cart = [];
let currentUser = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    document.getElementById('cartBtn').addEventListener('click', openCart);
    document.getElementById('searchBtn').addEventListener('click', openSearch);
    document.getElementById('accountBtn').addEventListener('click', openAccount);
    
    createDots();
    startInterval();
    
    const slideshowContainer = document.querySelector('.slideshow-container');
    if (slideshowContainer) {
        slideshowContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
        slideshowContainer.addEventListener('mouseleave', startInterval);
    }
    
    loadProducts();
});

// ===== SEARCH FUNCTIONALITY =====
function openSearch() {
    document.getElementById('searchModal').classList.add('active');
    document.getElementById('searchInput').focus();
}

function closeSearch() {
    document.getElementById('searchModal').classList.remove('active');
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').innerHTML = '';
}

function searchPerfumes() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const results = document.getElementById('searchResults');
    
    if (query.length < 2) {
        results.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">Type at least 2 characters to search...</p>';
        return;
    }
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
    
    if (filteredProducts.length === 0) {
        results.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No perfumes found matching your search.</p>';
        return;
    }
    
    results.innerHTML = filteredProducts.map(product => `
        <div class="search-result-item" onclick="addToCartFromSearch(${product.id})">
            <div class="search-result-info">
                <h4>${product.name}</h4>
                <p>${product.description} - ${product.volume}</p>
            </div>
            <div class="search-result-price">₱${product.price.toFixed(2)}</div>
        </div>
    `).join('');
}

function addToCartFromSearch(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        addToCart(product.name, product.price, product.volume);
        closeSearch();
    }
}

// ===== ACCOUNT FUNCTIONALITY =====
function openAccount() {
    document.getElementById('accountModal').classList.add('active');
    if (currentUser) showLoggedInView();
}

function closeAccount() {
    document.getElementById('accountModal').classList.remove('active');
}

function showLogin() {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loggedInView').style.display = 'none';
}

function showSignup() {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
    document.getElementById('loggedInView').style.display = 'none';
}

function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = { name: user.name, email: user.email };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showNotification('Login successful!');
        showLoggedInView();
    } else {
        alert('Invalid email or password');
    }
}

function signup() {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;
    
    if (!name || !email || !password || !confirm) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password !== confirm) {
        alert('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === email)) {
        alert('Email already registered');
        return;
    }
    
    users.push({ name, email, password });
    localStorage.setItem('users', JSON.stringify(users));
    
    currentUser = { name, email };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    showNotification('Account created successfully!');
    showLoggedInView();
}

function showLoggedInView() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loggedInView').style.display = 'block';
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}!`;
    document.getElementById('userEmail').textContent = currentUser.email;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showNotification('Logged out successfully');
    closeAccount();
    setTimeout(() => {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('loggedInView').style.display = 'none';
    }, 300);
}

// ===== HOW IT WORKS MODAL =====
function openHowItWorks() {
    document.getElementById('howModal').classList.add('active');
}
function closeHowItWorks() {
    document.getElementById('howModal').classList.remove('active');
}

// ===== SHOP MODAL =====
function openShopModal() {
    document.getElementById('shopModal').classList.add('active');
}
function closeShopModal() {
    document.getElementById('shopModal').classList.remove('active');
}

// ===== FIXED FUNCTION WITH PESO =====
function loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <img class="product-image" src="${product.image}" alt="${product.name}">
            <div class="product-label">Details</div>
            <div class="product-price">₱${product.price.toFixed(2)}</div>
            <div class="stars">⭐⭐⭐⭐⭐</div>
            <div class="volume">${product.volume}</div>
            <div class="product-info">
                <strong>${product.name}</strong>
                <p style="font-size: 13px; color: #666; margin-top: 5px;">${product.description}</p>
            </div>
            <button class="add-to-cart-btn" onclick="addToCart('${product.name}', ${product.price}, '${product.volume}')">Add to Cart</button>
        </div>
    `).join('');
}

// ===== CART FUNCTIONALITY =====
function addToCart(name, price, volume) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) existingItem.quantity++;
    else cart.push({ name, price, volume, quantity: 1 });
    updateCart();
    showNotification('Added to cart!');
}

function updateCart() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const totalAmount = document.getElementById('totalAmount');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        totalAmount.textContent = '₱0.00';
        return;
    }
    
    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₱${item.price.toFixed(2)} - ${item.volume}</div>
            </div>
            <div class="quantity-controls">
                <button class="qty-btn" onclick="changeQuantity(${index}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="changeQuantity(${index}, 1)">+</button>
                <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalAmount.textContent = '₱' + total.toFixed(2);
}

function changeQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) cart.splice(index, 1);
    updateCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

function openCart() {
    document.getElementById('cartModal').classList.add('active');
}
function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    if (!currentUser) {
        alert('Please login to checkout');
        closeCart();
        openAccount();
        return;
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    alert(`Order placed successfully!\n\nTotal: ₱${total.toFixed(2)}\n\nThank you for your purchase, ${currentUser.name}!`);
    cart = [];
    updateCart();
    closeCart();
}

// ===== NOTIFICATION =====
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        z-index: 5000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(400px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// ===== SLIDESHOW FUNCTIONALITY =====
let currentSlide = 0;
let slideInterval;

function createDots() {
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('slideDots');
    slides.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = 'dot';
        if (i === 0) dot.classList.add('active');
        dot.onclick = () => goToSlide(i);
        dotsContainer.appendChild(dot);
    });
}

function updateDots() {
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
}

function moveSlide(direction) {
    const slides = document.querySelectorAll('.slide');
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    updateSlideshow();
}

function goToSlide(index) {
    currentSlide = index;
    updateSlideshow();
}

function updateSlideshow() {
    const wrapper = document.getElementById('slideshowWrapper');
    wrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateDots();
    resetInterval();
}

function autoSlide() {
    const slides = document.querySelectorAll('.slide');
    currentSlide = (currentSlide + 1) % slides.length;
    updateSlideshow();
}

function startInterval() {
    slideInterval = setInterval(autoSlide, 2000);
}
function resetInterval() {
    clearInterval(slideInterval);
    startInterval();
}
