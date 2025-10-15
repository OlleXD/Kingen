/**
 * Fenro Shop Script
 * Embeddable e-commerce solution
 * 
 * Usage:
 * <script src="https://fenro.com/shop.js" data-shop-id="YOUR_SHOP_ID"></script>
 * <div id="fenro-products"></div>
 * <div id="fenro-cart"></div>
 */

(function() {
  'use strict';
  
  // Get shop ID from script tag
  const scriptTag = document.currentScript;
  const shopId = scriptTag?.getAttribute('data-shop-id');
  
  if (!shopId) {
    console.error('Fenro Shop: Missing data-shop-id attribute');
    return;
  }
  
  // Configuration
  const FENRO_API = scriptTag?.getAttribute('data-api-url') || 'http://localhost:3000';
  const CURRENCY = scriptTag?.getAttribute('data-currency') || 'SEK';
  
  // State
  let products = [];
  let cart = [];
  
  // Load cart from localStorage
  function loadCart() {
    try {
      const savedCart = localStorage.getItem(`fenro-cart-${shopId}`);
      if (savedCart) {
        cart = JSON.parse(savedCart);
      }
    } catch (e) {
      console.error('Failed to load cart:', e);
    }
  }
  
  // Save cart to localStorage
  function saveCart() {
    try {
      localStorage.setItem(`fenro-cart-${shopId}`, JSON.stringify(cart));
      renderCart();
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  }
  
  // Fetch products from Fenro API
  async function fetchProducts() {
    try {
      const response = await fetch(`${FENRO_API}/api/shop/${shopId}/products`);
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      const data = await response.json();
      products = data.products || [];
      renderProducts();
    } catch (error) {
      console.error('Fenro Shop: Failed to fetch products', error);
      showError('Kunde inte ladda produkter');
    }
  }
  
  // Add product to cart
  function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.images?.[0] || null
      });
    }
    
    saveCart();
    showNotification(`${product.name} tillagd i varukorgen!`);
  }
  
  // Remove from cart
  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
  }
  
  // Update quantity
  function updateQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
      item.quantity = Math.max(0, quantity);
      if (item.quantity === 0) {
        removeFromCart(productId);
      } else {
        saveCart();
      }
    }
  }
  
  // Calculate cart total
  function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }
  
  // Render products
  function renderProducts() {
    const container = document.getElementById('fenro-products');
    if (!container) return;
    
    if (products.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #666;">Inga produkter tillgängliga</p>';
      return;
    }
    
    container.innerHTML = `
      <div class="fenro-products-grid">
        ${products.map(product => `
          <div class="fenro-product-card">
            ${product.images?.[0] ? `
              <img src="${product.images[0]}" alt="${product.name}" class="fenro-product-image">
            ` : ''}
            <div class="fenro-product-info">
              <h3 class="fenro-product-name">${product.name}</h3>
              ${product.description ? `
                <p class="fenro-product-description">${product.description}</p>
              ` : ''}
              <p class="fenro-product-price">${formatPrice(product.price)}</p>
              <button 
                class="fenro-add-to-cart-btn" 
                onclick="window.FenroShop.addToCart('${product.id}')"
                ${product.stock <= 0 ? 'disabled' : ''}
              >
                ${product.stock <= 0 ? 'Slutsåld' : 'Lägg i varukorg'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  // Render cart
  function renderCart() {
    const container = document.getElementById('fenro-cart');
    if (!container) return;
    
    if (cart.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #666;">Varukorgen är tom</p>';
      return;
    }
    
    container.innerHTML = `
      <div class="fenro-cart">
        <h3>Varukorg (${cart.length})</h3>
        <div class="fenro-cart-items">
          ${cart.map(item => `
            <div class="fenro-cart-item">
              ${item.image ? `<img src="${item.image}" alt="${item.name}" class="fenro-cart-item-image">` : ''}
              <div class="fenro-cart-item-info">
                <h4>${item.name}</h4>
                <p>${formatPrice(item.price)}</p>
              </div>
              <div class="fenro-cart-item-quantity">
                <button onclick="window.FenroShop.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                <span>${item.quantity}</span>
                <button onclick="window.FenroShop.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
              </div>
              <button class="fenro-remove-btn" onclick="window.FenroShop.removeFromCart('${item.id}')">×</button>
            </div>
          `).join('')}
        </div>
        <div class="fenro-cart-total">
          <strong>Totalt: ${formatPrice(getCartTotal())}</strong>
        </div>
        <button class="fenro-checkout-btn" onclick="window.FenroShop.checkout()">
          Till kassan
        </button>
      </div>
    `;
  }
  
  // Checkout
  async function checkout() {
    if (cart.length === 0) {
      showNotification('Varukorgen är tom');
      return;
    }
    
    // Simple checkout - collect customer info
    const customerEmail = prompt('Din e-postadress:');
    if (!customerEmail) return;
    
    const customerName = prompt('Ditt namn:');
    if (!customerName) return;
    
    try {
      const response = await fetch(`${FENRO_API}/api/shop/${shopId}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_email: customerEmail,
          customer_name: customerName,
          items: cart,
          total: getCartTotal()
        })
      });
      
      if (!response.ok) {
        throw new Error('Checkout failed');
      }
      
      const data = await response.json();
      
      // Clear cart
      cart = [];
      saveCart();
      
      showNotification('Tack för din beställning! Order: ' + data.orderNumber);
    } catch (error) {
      console.error('Checkout error:', error);
      showError('Beställningen misslyckades. Försök igen.');
    }
  }
  
  // Utility functions
  function formatPrice(price) {
    return `${price.toFixed(2)} ${CURRENCY}`;
  }
  
  function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'fenro-notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
  
  function showError(message) {
    alert(message);
  }
  
  // Inject CSS
  function injectStyles() {
    const styles = `
      .fenro-products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 20px;
        padding: 20px 0;
      }
      
      .fenro-product-card {
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
        transition: box-shadow 0.3s;
      }
      
      .fenro-product-card:hover {
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      .fenro-product-image {
        width: 100%;
        height: 200px;
        object-fit: cover;
      }
      
      .fenro-product-info {
        padding: 15px;
      }
      
      .fenro-product-name {
        margin: 0 0 8px 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .fenro-product-description {
        margin: 0 0 12px 0;
        font-size: 14px;
        color: #666;
      }
      
      .fenro-product-price {
        margin: 0 0 12px 0;
        font-size: 20px;
        font-weight: 700;
        color: #2563eb;
      }
      
      .fenro-add-to-cart-btn {
        width: 100%;
        padding: 10px;
        background: #2563eb;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.3s;
      }
      
      .fenro-add-to-cart-btn:hover:not(:disabled) {
        background: #1d4ed8;
      }
      
      .fenro-add-to-cart-btn:disabled {
        background: #9ca3af;
        cursor: not-allowed;
      }
      
      .fenro-cart {
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        padding: 20px;
        background: white;
      }
      
      .fenro-cart h3 {
        margin: 0 0 15px 0;
      }
      
      .fenro-cart-items {
        margin-bottom: 20px;
      }
      
      .fenro-cart-item {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 15px 0;
        border-bottom: 1px solid #f0f0f0;
      }
      
      .fenro-cart-item-image {
        width: 60px;
        height: 60px;
        object-fit: cover;
        border-radius: 4px;
      }
      
      .fenro-cart-item-info {
        flex: 1;
      }
      
      .fenro-cart-item-info h4 {
        margin: 0 0 4px 0;
        font-size: 14px;
      }
      
      .fenro-cart-item-info p {
        margin: 0;
        color: #666;
        font-size: 14px;
      }
      
      .fenro-cart-item-quantity {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      
      .fenro-cart-item-quantity button {
        width: 28px;
        height: 28px;
        border: 1px solid #e0e0e0;
        background: white;
        border-radius: 4px;
        cursor: pointer;
        font-size: 16px;
      }
      
      .fenro-remove-btn {
        width: 28px;
        height: 28px;
        border: none;
        background: #ef4444;
        color: white;
        border-radius: 4px;
        cursor: pointer;
        font-size: 20px;
      }
      
      .fenro-cart-total {
        padding: 15px 0;
        font-size: 18px;
        text-align: right;
      }
      
      .fenro-checkout-btn {
        width: 100%;
        padding: 12px;
        background: #10b981;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
      }
      
      .fenro-checkout-btn:hover {
        background: #059669;
      }
      
      .fenro-notification {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.3s;
        z-index: 10000;
      }
      
      .fenro-notification.show {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }
  
  // Initialize
  function init() {
    injectStyles();
    loadCart();
    fetchProducts();
    renderCart();
  }
  
  // Expose public API
  window.FenroShop = {
    addToCart,
    removeFromCart,
    updateQuantity,
    checkout,
    refresh: fetchProducts
  };
  
  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

