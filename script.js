// Shared behavior for all pages

// Slider images (only used where slider markup exists)
const slides = [
  { img: 'images/deco.jpg', label: 'Deco Floor' },
  { img: 'images/Plywood.jpg', label: 'Plywood' },
  { img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600', label: 'MDF Boards' },
  { img: 'images/furniture1.jpg', label: 'Furniture' },
  { img: 'images/sustainablelogo.png', label: 'Sustainable Wood' }
];

let currentSlide = 0;
let autoSlideInterval = null;

// Toggle mobile menu
function toggleMenu() {
  const nav = document.getElementById('mainNav');
  const toggle = document.querySelector('.menu-toggle');
  if (!nav) return;
  nav.classList.toggle('active');
  if (toggle) toggle.setAttribute('aria-expanded', nav.classList.contains('active') ? 'true' : 'false');
  if (nav.classList.contains('active')) {
    document.addEventListener('click', closeMenuOnClickOutside);
  } else {
    document.removeEventListener('click', closeMenuOnClickOutside);
    document.querySelectorAll('.has-dropdown').forEach(item => item.classList.remove('open'));
  }
}
function closeMenuOnClickOutside(e) {
  const nav = document.getElementById('mainNav');
  const menuToggle = document.querySelector('.menu-toggle');
  if (!nav || !menuToggle) return;
  if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
    nav.classList.remove('active');
    document.querySelectorAll('.has-dropdown').forEach(item => item.classList.remove('open'));
    document.removeEventListener('click', closeMenuOnClickOutside);
    const toggle = document.querySelector('.menu-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
}

// Dropdown toggle (accepts event)
function toggleDropdown(element, event) {
  event = event || window.event;
  const parent = element.parentElement;
  const isOpen = parent.classList.contains('open');
  document.querySelectorAll('.has-dropdown').forEach(item => item.classList.remove('open'));
  if (!isOpen) parent.classList.add('open');
  if (event && event.preventDefault) event.preventDefault();
}

// Slider functions
function updateSlider() {
  const slider = document.getElementById('heroSlider');
  const label = document.getElementById('slideLabel');
  const dots = document.querySelectorAll('.slider-dot');
  if (!slider) return;
  slider.style.opacity = '0';
  setTimeout(() => {
    slider.src = slides[currentSlide].img || slider.src;
    slider.style.opacity = '1';
  }, 200);
  if (label) label.textContent = slides[currentSlide].label || '';
  dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
}
function changeSlide(direction) {
  currentSlide = (currentSlide + direction + slides.length) % slides.length;
  updateSlider();
  resetAutoSlide();
}
function goToSlide(index) {
  currentSlide = index;
  updateSlider();
  resetAutoSlide();
}
function startAutoSlide() {
  clearInterval(autoSlideInterval);
  autoSlideInterval = setInterval(() => changeSlide(1), 5000);
}
function resetAutoSlide() {
  clearInterval(autoSlideInterval);
  startAutoSlide();
}

// Gallery filter
function filterGallery(category, button) {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  if (button) button.classList.add('active');
  document.querySelectorAll('.gallery-item').forEach(item => {
    if (category === 'all' || item.dataset.category === category) {
      item.classList.remove('hidden');
      item.style.opacity = '0';
      setTimeout(() => item.style.opacity = '1', 50);
    } else {
      item.classList.add('hidden');
    }
  });
}

// Contact form handling
function handleSubmit(e) {
  e.preventDefault();
  showNotification('Thank you for your message! We will get back to you soon.', 'success');
  e.target.reset();
}
function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed; top: 20px; right: 20px;
    background: ${type === 'success' ? '#4CAF50' : '#f44336'};
    color: white; padding: 15px 25px; border-radius: 5px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 10000;
    font-family: sans-serif; animation: slideIn 0.3s ease;
  `;
  const style = document.createElement('style');
  style.textContent = `@keyframes slideIn { from { transform: translateX(100%); opacity:0 } to { transform: translateX(0); opacity:1 } } @keyframes slideOut { from { transform: translateX(0); opacity:1 } to { transform: translateX(100%); opacity:0 } }`;
  document.head.appendChild(style);
  document.body.appendChild(notification);
  setTimeout(() => { notification.style.animation = 'slideOut 0.3s ease'; setTimeout(()=>notification.remove(),300); }, 3000);
}

// Smart link handling:
// - If link points to a fragment that exists on the current page, smooth-scroll.
// - If link points to another page, allow navigation.
document.addEventListener('click', function(e) {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href') || '';

  // External links, mailto, tel: allow default
  if (/^(https?:|mailto:|tel:)/i.test(href)) return;

  // Fragment only
  if (href.startsWith('#')) {
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const mainNav = document.getElementById('mainNav'); if (mainNav) mainNav.classList.remove('active');
    }
    return;
  }

  // page.html#fragment or page.html
  const parts = href.split('#');
  const page = parts[0];
  const frag = parts[1] ? ('#' + parts[1]) : null;
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const targetPage = page || currentPage;
  const samePage = (targetPage === currentPage) || (targetPage === '' && currentPage === 'index.html');

  if (samePage && frag) {
    const target = document.querySelector(frag);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const mainNav = document.getElementById('mainNav'); if (mainNav) mainNav.classList.remove('active');
    }
    return;
  }
  // otherwise allow navigation to other pages
});

// Initialization
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('heroSlider')) {
    startAutoSlide();
    updateSlider();
  }
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', handleSubmit);

  document.querySelectorAll('.has-dropdown > a').forEach(a => {
    a.addEventListener('click', function(ev) {
      const href = a.getAttribute('href') || '';
      // If href points to a different page, allow navigation
      if (href && href.indexOf('.html') !== -1 && href.split('#')[0] !== window.location.pathname.split('/').pop()) {
        return;
      }
      ev.preventDefault();
      const parent = a.parentElement;
      parent.classList.toggle('open');
    });
  });

  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (!header) return;
    const currentScroll = window.pageYOffset;
    header.style.boxShadow = currentScroll > 100 ? '0 4px 20px rgba(0,0,0,0.15)' : '0 2px 10px rgba(0,0,0,0.1)';
  });
});



// ==================== CONFIGURATION ====================
// REPLACE THESE WITH YOUR ACTUAL DETAILS
const WHATSAPP_NUMBER = '1234567890'; // Your WhatsApp number with country code (e.g., 254712345678)
const MESSENGER_PAGE = 'yourpage'; // Your Facebook page username
// =====================================================

// Mobile Menu Toggle
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!menuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('active');
    }
});

// ==================== TAB FUNCTIONALITY ====================
function initTabs() {
    const allTabBtns = document.querySelectorAll('.tab-btn');
    
    allTabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            const boardCard = this.closest('.board-card');
            
            // Get all tabs and contents in this specific card
            const tabsInCard = boardCard.querySelectorAll('.tab-btn');
            const contentsInCard = boardCard.querySelectorAll('.tab-content');
            
            // Remove active from all tabs in this card
            tabsInCard.forEach(t => t.classList.remove('active'));
            contentsInCard.forEach(c => c.classList.remove('active'));
            
            // Add active to clicked tab
            this.classList.add('active');
            
            // Show corresponding content
            const targetContent = document.getElementById(tabId);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

// ==================== UPDATE ALL LINKS ====================
function updateAllLinks() {
    // Update floating WhatsApp button
    const whatsappBtn = document.querySelector('.chat-btn.whatsapp');
    if (whatsappBtn) {
        whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}`;
    }
    
    // Update floating Messenger button
    const messengerBtn = document.querySelector('.chat-btn.messenger');
    if (messengerBtn) {
        messengerBtn.href = `https://m.me/${MESSENGER_PAGE}`;
    }
    
    // Update all "Ask us for a quote" links
    const quoteLinks = document.querySelectorAll('.quote-link');
    quoteLinks.forEach((link, index) => {
        const boardTypes = ['MDF boards', 'Plywood boards', 'Particle boards', 'Blockboards', 'Shutterply'];
        const boardType = boardTypes[index] || 'your products';
        const message = `Hello, I would like to request a quote for ${boardType}`;
        const encodedMessage = encodeURIComponent(message);
        link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    });
    
    // Update footer "Ask for quote" link
    const footerQuoteLink = document.querySelector('.site-map-grid a[href*="wa.me"]');
    if (footerQuoteLink) {
        footerQuoteLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=Hello%2C%20I%20would%20like%20to%20request%20a%20quote`;
    }
}

// ==================== INITIALIZE ====================
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    updateAllLinks();
});

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});