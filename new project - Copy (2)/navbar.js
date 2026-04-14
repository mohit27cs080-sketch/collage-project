// navbar.js
// This script injects the premium Amazon-like navigation bar and dynamic sidebar into the page.

// Global Cart Interceptor to Route Cart to DB
(function() {
    try {
        const originalGetItem = Storage.prototype.getItem;
        const originalSetItem = Storage.prototype.setItem;
        
        Storage.prototype.getItem = function(key) {
            if (key === 'cartItems') {
                const currentEmail = originalGetItem.call(this, 'currentUserEmail');
                if (currentEmail) {
                    const db = JSON.parse(originalGetItem.call(this, 'usersDb') || '{}');
                    if (db[currentEmail]) return JSON.stringify(db[currentEmail].cartItems || []);
                }
            }
            return originalGetItem.call(this, key);
        };
        
        Storage.prototype.setItem = function(key, value) {
            if (key === 'cartItems') {
                const currentEmail = originalGetItem.call(this, 'currentUserEmail');
                if (currentEmail) {
                    const db = JSON.parse(originalGetItem.call(this, 'usersDb') || '{}');
                    if (db[currentEmail]) {
                        try {
                            db[currentEmail].cartItems = JSON.parse(value);
                            originalSetItem.call(this, 'usersDb', JSON.stringify(db));
                        } catch(e){}
                        return; // prevent global write
                    }
                }
            }
            originalSetItem.call(this, key, value);
        };
    } catch(e) {}
})();

// Calculate absolute root using the location of this script (navbar.js is always in root)
const ROOT_URL = (document.currentScript ? document.currentScript.src.replace('navbar.js', '') : (new URL(BASE_PATH || "./", window.location.href).href));

// Prevent blink by injecting styles and database immediately into the head
document.write('<link rel="stylesheet" href="' + ROOT_URL + 'style.css">');
document.write('<script src="' + ROOT_URL + 'database/products.js"><\/script>');

const navbarHTML = `
<div id="nav-loader"></div>

<header>
    <!-- Top Navigation (Official) -->
    <div class="nav-top">
        <!-- Logo (Compact) -->
        <a href="${ROOT_URL}index.html" class="nav-box nav-logo">
            <span style="font-size:22px; font-weight:800; letter-spacing:-1px; color: var(--nav-accent); font-family:'Outfit',sans-serif;">SMART<span style="color:var(--nav-text-primary);">ECOM</span></span>
        </a>

        <!-- Search Bar (Official Centered) -->
        <div class="nav-search">
            <input type="text" class="search-input" placeholder="Search for products, brands and more">
            <button class="search-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
            </button>
        </div>

        <!-- User Actions (Professional with Icons) -->
        <div style="display: flex; align-items: center; gap: 4px;">
            <a href="#" class="nav-box nav-location" id="nav-location-btn" style="display: flex; align-items: center; gap: 8px;">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <div style="display: flex; flex-direction: column;">
                    <span class="line-1" id="nav-location-line-1" style="font-size: 10px;">Deliver to</span>
                    <span class="line-2" style="font-size: 13px; font-weight:700;"></span>
                </div>
            </a>

            <a href="${ROOT_URL}sign-in/index.html" class="nav-box" style="display: flex; align-items: center; gap: 8px;">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <div style="display: flex; flex-direction: column;">
                   
                    <span class="line-2" style="font-weight:700;">Account</span>
                </div>
            </a>

            <a href="${ROOT_URL}orders/index.html" class="nav-box" style="display: flex; align-items: center; gap: 8px;">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <div style="display: flex; flex-direction: column;">
                    
                    <span class="line-2" style="font-weight:700;">Orders</span>
                </div>
            </a>

            <a href="${ROOT_URL}cart/index.html" class="nav-box" style="flex-direction: row; align-items: center; gap: 6px;">
                <div style="position: relative;">
                    <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <path d="M16 10a4 4 0 0 1-8 0"></path>
                    </svg>
                    <span class="cart-count" style="background: #ef4444; color: white; border-radius: 50%; width: 14px; height: 14px; display: flex; align-items: center; justify-content: center; font-size: 9px; position: absolute; top: -6px; right: -6px; font-weight:800;">0</span>
                </div>
                <span style="font-weight: 700; font-size: 13px;">Cart</span>
            </a>
        </div>
    </div>

    <!-- Official Category Bar (Combined & Scrollable) -->
    <div class="nav-categories">
        <a href="#" id="nav-all-menu" class="cat-item" style="color: var(--nav-accent); font-weight: 700; border-right: 1px solid var(--nav-border); padding-right: 20px; margin-right: 10px;">
            <span class="cat-icon">☰</span>
            <span class="cat-text">All Categories</span>
        </a>
        <a href="${ROOT_URL}mobiles/index.html" class="cat-item">
            <span class="cat-icon">📱</span>
            <span class="cat-text">Mobiles</span>
        </a>
        <a href="${ROOT_URL}fashion/index.html" class="cat-item">
            <span class="cat-icon">👗</span>
            <span class="cat-text">Fashion</span>
        </a>
        <a href="${ROOT_URL}electronics/index.html" class="cat-item">
            <span class="cat-icon">💻</span>
            <span class="cat-text">Electronics</span>
        </a>
        <a href="${ROOT_URL}home-kitchen/index.html" class="cat-item">
            <span class="cat-icon">🏠</span>
            <span class="cat-text">Home</span>
        </a>
        <a href="${ROOT_URL}appliances/index.html" class="cat-item">
            <span class="cat-icon">🧺</span>
            <span class="cat-text">Appliances</span>
        </a>
        <a href="${ROOT_URL}toys/index.html" class="cat-item">
            <span class="cat-icon">🧸</span>
            <span class="cat-text">Toys</span>
        </a>
        <a href="${ROOT_URL}beauty-personal-care/index.html" class="cat-item">
            <span class="cat-icon">💄</span>
            <span class="cat-text">Beauty</span>
        </a>
        <a href="${ROOT_URL}todays-deals/index.html" class="cat-item">
            <span class="cat-icon">🔥</span>
            <span class="cat-text">Deals</span>
        </a>
        <a href="${ROOT_URL}bestsellers/index.html" class="cat-item">
            <span class="cat-icon">🏆</span>
            <span class="cat-text">Bestsellers</span>
        </a>
        <a href="${ROOT_URL}new-releases/index.html" class="cat-item">
            <span class="cat-icon">✨</span>
            <span class="cat-text">New</span>
        </a>
        <a href="${ROOT_URL}customer-service/index.html" class="cat-item">
            <span class="cat-icon">🎧</span>
            <span class="cat-text">Support</span>
        </a>
        <a href="${ROOT_URL}prime/index.html" class="cat-item">
            <span class="cat-icon">👑</span>
            <span class="cat-text">Prime</span>
        </a>
        <a href="${ROOT_URL}sell/index.html" class="cat-item" id="nav-sell-link">
            <span class="cat-icon">🛍️</span>
            <span class="cat-text">Sell</span>
        </a>
        <a href="${ROOT_URL}admin/index.html" class="cat-item" id="nav-admin-link">
            <span class="cat-icon">⚙️</span>
            <span class="cat-text">Admin</span>
        </a>
    </div>
</header>

<!-- === Location Modal Overlay === -->
<div id="location-overlay" class="sidebar-overlay" style="z-index: 1005;"></div>

<!-- === Location Modal === -->
<div id="location-modal" class="location-modal">
    <div class="location-modal-header">
        <h3>Choose your address</h3>
        <button id="close-location-modal" class="close-location-modal">&times;</button>
    </div>
    <div class="location-modal-content">
        <p class="loc-desc">Delivery options and delivery speeds may vary for different locations</p>
        
        <!-- Display Current Address -->
        <div id="current-address-display" style="display: none; background: #e0f2fe; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border: 1px solid #bae6fd;">
            <div style="font-size: 12px; font-weight: bold; color: #0284c7; text-transform: uppercase; margin-bottom: 4px;">Current Active Location</div>
            <div id="modal-current-location-text" style="font-size: 15px; font-weight: 700; color: #0c4a6e;">-</div>
        </div>

        <!-- Sign-in section (hidden if logged in) -->
        <div class="location-signin-box" id="location-signin-section">
            <button id="modal-signin-btn" class="signin-btn-premium">Sign in to see your addresses</button>
        </div>
        <div class="location-divider" id="location-divider-text"><span>or enter a new address</span></div>
        <div class="address-form-premium" style="display: flex; flex-direction: column; gap: 12px;">
            <input type="text" id="address-input" class="pincode-premium-input" placeholder="Flat, House no., Area, Street">
            <input type="text" id="city-input" class="pincode-premium-input" placeholder="City">
            <input type="text" id="state-input" class="pincode-premium-input" placeholder="State">
            <input type="text" id="pincode-input" class="pincode-premium-input" placeholder="Pincode" maxlength="6">
            <button id="apply-pincode-btn" class="signin-btn-premium" style="margin-top: 5px;">Save Address</button>
        </div>
    </div>
</div>

<!-- === Sidebar Overlay === -->
<div id="sidebar-overlay" class="sidebar-overlay">
    <button id="close-sidebar-x" class="close-sidebar-x">&times;</button>
</div>

<!-- === Sidebar Container === -->
<div id="sidebar" class="sidebar">
    <div class="sidebar-header" style="background: var(--nav-gradient); border-bottom: 4px solid var(--accent-blue); position: relative;">
        <span class="user-icon" style="background: rgba(255,255,255,0.1); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px;">👤</span>
        <span id="sidebar-user-greeting">Hello, sign in</span>
        <button id="close-sidebar-mobile" class="close-sidebar-mobile" style="position: absolute; right: 15px; top: 10px; font-size: 32px; color: white; background: transparent; border: none; cursor: pointer; line-height: 1; padding: 5px;">&times;</button>
    </div>
    
    <div class="sidebar-content">
        <!-- Trending Section -->
        <div class="sidebar-section">
            <h3>Trending</h3>
            <a href="${ROOT_URL}bestsellers/index.html" class="sidebar-item">Bestsellers</a>
            <a href="${ROOT_URL}new-releases/index.html" class="sidebar-item">New Releases</a>
            <a href="#" class="sidebar-item">Movers and Shakers</a>
        </div>
        

        <!-- Shop by Category -->
        <div class="sidebar-section">
            <h3>Shop by Category</h3>
            <a href="${ROOT_URL}mobiles/index.html" class="sidebar-item">Mobiles, Computers <span class="arrow">&rsaquo;</span></a>
            <a href="${ROOT_URL}electronics/index.html" class="sidebar-item">Television & Electronics <span class="arrow">&rsaquo;</span></a>
            <a href="${ROOT_URL}appliances/index.html" class="sidebar-item">Large Appliances <span class="arrow">&rsaquo;</span></a>
            <a href="${ROOT_URL}fashion/index.html" class="sidebar-item">Men's Fashion <span class="arrow">&rsaquo;</span></a>
            <a href="${ROOT_URL}fashion/index.html" class="sidebar-item">Women's Fashion <span class="arrow">&rsaquo;</span></a>
            
            <div id="extra-categories" style="display: none;">
                <a href="${ROOT_URL}toys/index.html" class="sidebar-item">Toys & Hobby <span class="arrow">&rsaquo;</span></a>
                <a href="${ROOT_URL}home-kitchen/index.html" class="sidebar-item">Home & Kitchen <span class="arrow">&rsaquo;</span></a>
                <a href="${ROOT_URL}books/index.html" class="sidebar-item">Books <span class="arrow">&rsaquo;</span></a>
                <a href="${ROOT_URL}gift-cards/index.html" class="sidebar-item">Gift Cards <span class="arrow">&rsaquo;</span></a>
                <a href="${ROOT_URL}car-motorbike/index.html" class="sidebar-item">Car & Motorbike <span class="arrow">&rsaquo;</span></a>
            </div>

            <a href="#" id="see-all-btn" class="sidebar-item">
                <span id="see-all-text">See all</span> 
                <span class="arrow" id="see-all-icon" style="transform: rotate(90deg); display:inline-block; transition: transform 0.3s;">&rsaquo;</span>
            </a>
        </div>

        <!-- Help & Settings Section -->
        <div class="sidebar-section">
            <h3>Help & Settings</h3>
            <a href="${ROOT_URL}your-account/index.html" class="sidebar-item">Your Account</a>
            <a href="${ROOT_URL}customer-service/index.html" class="sidebar-item">Customer Service</a>
            <a href="${ROOT_URL}sign-in/index.html" class="sidebar-item">Sign in</a>
        </div>
    </div>
</div>
`;

// Inject the complete layout immediately (no blink)
const navContainer = document.getElementById('navbar-container');
if (navContainer) navContainer.innerHTML = navbarHTML;

// Functionality and Event Listeners
(function () {
    const allMenuBtn = document.getElementById('nav-all-menu');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const closeBtnX = document.getElementById('close-sidebar-x');
    const closeSidebarMobile = document.getElementById('close-sidebar-mobile');

    function openSidebar(e) {
        e.preventDefault();
        sidebar.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent background scrolling
    }

    function closeSidebar(e) {
        if (e) e.preventDefault();
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = ''; // restore scrolling
    }

    if (allMenuBtn) allMenuBtn.addEventListener('click', openSidebar);
    if (closeBtnX) closeBtnX.addEventListener('click', closeSidebar);
    if (closeSidebarMobile) closeSidebarMobile.addEventListener('click', closeSidebar);
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            // Close sidebar when clicking outside of it (on the overlay itself)
            if (e.target === overlay) closeSidebar();
        });
    }

    const seeAllBtn = document.getElementById('see-all-btn');
    const extraCategories = document.getElementById('extra-categories');
    const seeAllText = document.getElementById('see-all-text');
    const seeAllIcon = document.getElementById('see-all-icon');

    if (seeAllBtn) {
        seeAllBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (extraCategories.style.display === 'none') {
                extraCategories.style.display = 'block';
                seeAllText.innerText = 'See less';
                seeAllIcon.style.transform = 'rotate(-90deg)';
            } else {
                extraCategories.style.display = 'none';
                seeAllText.innerText = 'See all';
                seeAllIcon.style.transform = 'rotate(90deg)';
            }
        });
    }

    // Location Modal Logic
    const locationBtn = document.getElementById('nav-location-btn');
    const locationModal = document.getElementById('location-modal');
    const locationOverlay = document.getElementById('location-overlay');
    const closeLocationModalBtn = document.getElementById('close-location-modal');
    const applyPincodeBtn = document.getElementById('apply-pincode-btn');
    const pincodeInput = document.getElementById('pincode-input');
    const cityInput = document.getElementById('city-input');
    const stateInput = document.getElementById('state-input');
    const addressInput = document.getElementById('address-input');
    const locationLine1 = document.getElementById('nav-location-line-1');

    function openLocModal(e) {
        if (e) e.preventDefault();

        // Ensure the latest address is shown every time modal opens
        const currentEmail = localStorage.getItem('currentUserEmail');
        const db = JSON.parse(localStorage.getItem('usersDb')) || {};
        const activeUser = currentEmail ? db[currentEmail] : null;
        const currentStoredLoc = activeUser ? activeUser.address : localStorage.getItem('userLocation');
        
        const modalCurrLoc = document.getElementById('modal-current-location-text');
        const currLocDisp = document.getElementById('current-address-display');
        if (currentStoredLoc && modalCurrLoc && currLocDisp) {
            modalCurrLoc.innerText = currentStoredLoc;
            currLocDisp.style.display = 'block';
        }

        locationModal.classList.add('active');
        locationOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLocModal(e) {
        if (e) e.preventDefault();
        locationModal.classList.remove('active');
        locationOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (locationBtn) locationBtn.addEventListener('click', openLocModal);
    if (closeLocationModalBtn) closeLocationModalBtn.addEventListener('click', closeLocModal);
    if (locationOverlay) locationOverlay.addEventListener('click', closeLocModal);

    if (applyPincodeBtn && pincodeInput) {
        applyPincodeBtn.addEventListener('click', () => {
            const pinVal = pincodeInput.value.trim();
            const cityVal = cityInput ? cityInput.value.trim() : '';
            const stateVal = stateInput ? stateInput.value.trim() : '';
            const addressVal = addressInput ? addressInput.value.trim() : '';

            if (pinVal.length === 6 && !isNaN(pinVal)) {
                let fullParts = [];
                if (addressVal) fullParts.push(addressVal);
                if (cityVal) fullParts.push(cityVal);
                if (stateVal) fullParts.push(stateVal);

                let fullAddressString = fullParts.length > 0 ? fullParts.join(', ') + " " + pinVal : pinVal;

                let displayLocation = pinVal;
                if (cityVal) {
                    displayLocation = cityVal + " " + pinVal;
                }

                if (locationLine1) {
                    locationLine1.innerText = "Delivering to " + displayLocation;
                }
                
                const currentEmail = localStorage.getItem('currentUserEmail');
                if (currentEmail) {
                    let db = JSON.parse(localStorage.getItem('usersDb')) || {};
                    if(db[currentEmail]) {
                        db[currentEmail].address = fullAddressString;
                        localStorage.setItem('usersDb', JSON.stringify(db));
                    }
                } else {
                    localStorage.setItem('userLocation', fullAddressString);
                }

                // Update modal view in realtime
                const modalCurrentLoc = document.getElementById('modal-current-location-text');
                const currentLocDisplay = document.getElementById('current-address-display');
                if (modalCurrentLoc && currentLocDisplay) {
                    modalCurrentLoc.innerText = fullAddressString;
                    currentLocDisplay.style.display = 'block';
                }

                // Clear the inputs
                pincodeInput.value = '';
                if (cityInput) cityInput.value = '';
                if (stateInput) stateInput.value = '';
                if (addressInput) addressInput.value = '';

                closeLocModal();
            } else {
                alert("Please enter a valid 6-digit Indian PIN code.");
            }
        });
    }

    // Language Dropdown Logic
    const langTrigger = document.getElementById('lang-menu-trigger');
    const langDropdown = document.getElementById('lang-dropdown');
    const currentLang = document.getElementById('current-lang');
    const langOptions = document.querySelectorAll('.lang-option');

    if (langTrigger && langDropdown) {
        langTrigger.addEventListener('mouseenter', () => {
            langDropdown.classList.add('active');
        });
        langTrigger.addEventListener('mouseleave', () => {
            langDropdown.classList.remove('active');
        });

        langOptions.forEach(opt => {
            opt.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const selLang = opt.getAttribute('data-lang');
                const selFlag = opt.getAttribute('data-flag');
                if (currentLang && selLang && selFlag) {
                    currentLang.innerText = `${selFlag} ${selLang} ▾`;
                }
                langDropdown.classList.remove('active');
            });
        });
    }

    // Check localStorage on load
    const currentEmail = localStorage.getItem('currentUserEmail');
    const db = JSON.parse(localStorage.getItem('usersDb')) || {};
    const activeUser = currentEmail ? db[currentEmail] : null;
    
    const isLoggedIn = !!activeUser;
    const userName = activeUser ? activeUser.name : null;
    const signinSection = document.getElementById('location-signin-section');
    const dividerText = document.getElementById('location-divider-text');

    if (isLoggedIn && userName) {
        const navGreeting = document.getElementById('nav-user-greeting');
        const sidebarGreeting = document.getElementById('sidebar-user-greeting');
        
        let displayGreeting = "Hello, " + userName;
        if (activeUser.primeStatus && activeUser.primeStatus.active) {
            displayGreeting = "👑 " + userName;
        }
        
        if (navGreeting) navGreeting.innerText = displayGreeting;
        if (sidebarGreeting) sidebarGreeting.innerText = displayGreeting;

        // Hide sign-in section in location modal if logged in
        if (signinSection) signinSection.style.display = 'none';
        if (dividerText) dividerText.style.display = 'none'; // hide "or enter" text

        // Role Based Visibility (Sell / Admin)
        const userRole = activeUser.role ? activeUser.role.toLowerCase() : 'buyer';
        const sellLink = document.getElementById('nav-sell-link');
        const adminLink = document.getElementById('nav-admin-link');
        
        // Show Sell if role is seller or both
        if (userRole === 'seller' || userRole === 'both' || userRole === 'admin') {
            if (sellLink) sellLink.style.display = 'flex';
        } else {
            if (sellLink) sellLink.style.display = 'none';
        }

        // Show Admin ONLY if role is admin
        if (userRole === 'admin') {
            if (adminLink) adminLink.style.display = 'flex';
        } else {
            if (adminLink) adminLink.style.display = 'none';
        }
    } else {
        // If not logged in, hide Sell and Admin by default
        const sellLink = document.getElementById('nav-sell-link');
        const adminLink = document.getElementById('nav-admin-link');
        if (sellLink) sellLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';

        // Make the modal signin button functional
        const modalSigninBtn = document.getElementById('modal-signin-btn');
        if (modalSigninBtn) {
            modalSigninBtn.addEventListener('click', () => {
                window.location.href = BASE_PATH + "sign-in/index.html";
            });
        }
    }

    const storedLocation = activeUser ? activeUser.address : localStorage.getItem('userLocation');
    const modalCurrentLoc = document.getElementById('modal-current-location-text');
    const currentLocDisplay = document.getElementById('current-address-display');

    if (storedLocation) {
        if (locationLine1) locationLine1.innerText = "Delivering to " + storedLocation;
        if (modalCurrentLoc && currentLocDisplay) {
            modalCurrentLoc.innerText = storedLocation;
            currentLocDisplay.style.display = 'block';
        }
    }

    // Sync global cart count on load
    try {
        const globalCartData = activeUser ? (activeUser.cartItems || []) : (JSON.parse(localStorage.getItem('cartItems')) || []);
        const globalTotalQty = globalCartData.reduce((s, i) => s + (parseInt(i.qty) || 1), 0);
        document.querySelectorAll('.cart-count').forEach(el => {
            el.textContent = globalTotalQty;
        });
    } catch(err) {
        console.error("Error parsing global cart", err);
    }

    // --- Dynamic Sell Link Context ---
    const sellLink = document.getElementById('nav-sell-link');
    if (sellLink) {
        const path = window.location.pathname;
        let detectedCat = '';
        if (path.includes('mobiles')) detectedCat = 'mobiles';
        else if (path.includes('fashion')) detectedCat = 'fashion';
        else if (path.includes('electronics')) detectedCat = 'electronics';
        else if (path.includes('home-kitchen')) detectedCat = 'home-kitchen';
        else if (path.includes('appliances')) detectedCat = 'appliances';
        else if (path.includes('toys')) detectedCat = 'toys';
        else if (path.includes('beauty-personal-care')) detectedCat = 'beauty-personal-care';
        
        if (detectedCat) {
            sellLink.href = `${ROOT_URL}sell/index.html?cat=${detectedCat}`;
        }
    }

    // SPA router removed to fix CSS styling and JS scope bugs on navigation.

    function syncNavbarState() {
        // Re-run cart count and sell link logic
        const currentEmail = localStorage.getItem('currentUserEmail');
        const db = JSON.parse(localStorage.getItem('usersDb') || '{}');
        const activeUser = currentEmail ? db[currentEmail] : null;
        
        try {
            const globalCartData = activeUser ? (activeUser.cartItems || []) : (JSON.parse(localStorage.getItem('cartItems')) || []);
            const globalTotalQty = globalCartData.reduce((s, i) => s + (parseInt(i.qty) || 1), 0);
            document.querySelectorAll('.cart-count').forEach(el => el.textContent = globalTotalQty);
        } catch(e){}

        const sellLink = document.getElementById('nav-sell-link');
        const path = window.location.pathname;
        let detectedCat = '';
        if (path.includes('mobiles')) detectedCat = 'mobiles';
        else if (path.includes('fashion')) detectedCat = 'fashion';
        else if (path.includes('electronics')) detectedCat = 'electronics';
        else if (path.includes('home-kitchen')) detectedCat = 'home-kitchen';
        else if (path.includes('appliances')) detectedCat = 'appliances';
        else if (path.includes('toys')) detectedCat = 'toys';
        else if (path.includes('beauty-personal-care')) detectedCat = 'beauty-personal-care';
        else if (path.includes('car-motorbike')) detectedCat = 'car-motorbike';
        else if (path.includes('computers')) detectedCat = 'computers';
        else if (path.includes('bestsellers')) detectedCat = 'electronics'; // Map special pages to a default seller cat
        else if (path.includes('new-releases')) detectedCat = 'electronics';
        else if (path.includes('todays-deals')) detectedCat = 'electronics';
        
        if (sellLink && detectedCat) sellLink.href = `${ROOT_URL}sell/index.html?cat=${detectedCat}`;
    }

})();
