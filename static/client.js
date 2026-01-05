document.addEventListener('DOMContentLoaded', () => {
  const dl = window.adobeDataLayer || [];
  const cartBadge = document.querySelector('[data-role="cart-count"]');

  // LocalStorage-based cart for static site
  const getCart = () => {
    try {
      const cart = localStorage.getItem('shopkart_cart');
      return cart ? JSON.parse(cart) : { items: [] };
    } catch {
      return { items: [] };
    }
  };

  const saveCart = (cart) => {
    try {
      localStorage.setItem('shopkart_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  };

  const updateCartBadge = (count) => {
    if (cartBadge) cartBadge.textContent = count;
  };

  const getCustData = () => {
    if (dl.length > 0 && dl[0].custData) {
      return dl[0].custData;
    }
    return {
      custId: '',
      emailID_plain: '',
      loginMethod: 'guest',
      loginStatus: 'anonymous',
      mobileNo_plain: ''
    };
  };

  const pushEvent = (payload) => {
    const custData = getCustData();
    dl.push({
      ...payload,
      eventInfo: { eventName: payload.event },
      custData: payload.custData || custData,
      timestamp: new Date().toISOString()
    });
  };

  const updateCartDisplay = () => {
    const cart = getCart();
    const count = cart.items?.reduce((sum, item) => sum + item.qty, 0) || 0;
    updateCartBadge(count);
    return cart;
  };

  // Initial cart badge refresh
  updateCartDisplay();

  // Product click handler
  const handleProductClick = (element, e) => {
    e.preventDefault();
    const data = element.dataset;
    const pageType = document.body.dataset.pageType || 'plp';
    const pageName = pageType === 'home' ? 'Home' : 'Product Listing';
    
    pushEvent({
      event: 'productClick',
      page: {
        language: 'en',
        pageName: pageName,
        pageType: pageType,
        url: window.location.href
      },
      product: [
        {
          productId: data.productId,
          productName: data.productName,
          productCategory: data.productCategory,
          brand: data.brand,
          price: Number(data.price),
          position: Number(data.position),
          quantity: 1
        }
      ]
    });
    setTimeout(() => {
      window.location.href = data.href;
    }, 120);
  };

  // PLP/Home product click (buttons and images)
  document.querySelectorAll('[data-action="view-product"]').forEach((btn) => {
    btn.addEventListener('click', (e) => handleProductClick(btn, e));
  });

  // Add to cart on PDP
  const addToCartForm = document.querySelector('#add-to-cart-form');
  if (addToCartForm) {
    addToCartForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(addToCartForm);
      const productId = formData.get('id');
      const qty = Number(formData.get('qty')) || 1;
      const productName = addToCartForm.dataset.productName;
      const price = Number(addToCartForm.dataset.price);
      const category = addToCartForm.dataset.category;
      const brand = addToCartForm.dataset.brand;
      const position = Number(addToCartForm.dataset.position);

      const cart = getCart();
      const existing = cart.items.find((item) => item.productId === productId);
      if (existing) {
        existing.qty += qty;
      } else {
        cart.items.push({
          productId,
          productName,
          price,
          qty,
          category,
          brand
        });
      }
      saveCart(cart);
      const count = cart.items.reduce((sum, item) => sum + item.qty, 0);
      updateCartBadge(count);

      const cartState = {
        items: cart.items.map(item => ({
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          qty: item.qty
        })),
        total: cart.items.reduce((sum, item) => sum + item.price * item.qty, 0)
      };

      pushEvent({
        event: 'scAdd',
        page: {
          language: 'en',
          pageName: `PDP - ${productName}`,
          pageType: 'pdp',
          url: window.location.href
        },
        product: [
          {
            productId,
            productName,
            productCategory: category,
            brand,
            price,
            position,
            quantity: qty
          }
        ],
        cart: cartState
      });

      const notice = document.querySelector('#cart-notice');
      if (notice) {
        notice.textContent = 'Added to cart. Proceed to cart or keep shopping.';
        notice.style.display = 'block';
      }
    });
  }

  // Remove from cart
  document.querySelectorAll('[data-action="remove-item"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.productId;
      const cart = getCart();
      cart.items = cart.items.filter((item) => item.productId !== productId);
      saveCart(cart);
      const cartState = {
        items: cart.items.map(item => ({
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          qty: item.qty
        })),
        total: cart.items.reduce((sum, item) => sum + item.price * item.qty, 0)
      };
      const count = cart.items.reduce((sum, item) => sum + item.qty, 0);
      updateCartBadge(count);
      pushEvent({
        event: 'scRemove',
        page: {
          language: 'en',
          pageName: 'Cart',
          pageType: 'cart',
          url: window.location.href
        },
        cart: cartState
      });
      window.location.reload();
    });
  });

  // Cart link open
  const cartLinks = document.querySelectorAll('[data-role="cart-link"]');
  cartLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('href');
      const cart = updateCartDisplay();
      const cartState = {
        items: cart.items.map(item => ({
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          qty: item.qty
        })),
        total: cart.items.reduce((sum, item) => sum + item.price * item.qty, 0)
      };
      pushEvent({
        event: 'scOpen',
        page: {
          language: 'en',
          pageName: document.title,
          pageType: document.body.dataset.pageType,
          url: window.location.href
        },
        cart: cartState
      });
      setTimeout(() => {
        window.location.href = target;
      }, 50);
    });
  });

  // Render cart page
  const cartContent = document.getElementById('cart-content');
  if (cartContent) {
    const cart = getCart();
    if (cart.items.length === 0) {
      cartContent.innerHTML = '<p>Your cart is empty. Browse the <a href="plp.html">catalog</a>.</p>';
    } else {
      const total = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
      cartContent.innerHTML = `
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Product</th>
              <th>Price</th>
              <th>Qty</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${cart.items.map(item => `
              <tr>
                <td style="width:80px;">
                  ${item.image ? `<img src="${item.image}" alt="${item.productName}" style="width:64px;height:64px;object-fit:cover;border-radius:8px;" />` : ''}
                </td>
                <td>${item.productName}<br/><span class="muted">${item.brand || ''}</span></td>
                <td>$${item.price}</td>
                <td>${item.qty}</td>
                <td>$${(item.price * item.qty).toFixed(2)}</td>
                <td>
                  <button class="button secondary" data-action="remove-item" data-product-id="${item.productId}">Remove</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="summary">
          <p><strong>Total:</strong> $${total.toFixed(2)}</p>
          <a class="button primary" href="checkout.html">Proceed to checkout</a>
        </div>
      `;
    }
  }

  // Render checkout page
  const checkoutContent = document.getElementById('checkout-content');
  if (checkoutContent) {
    const cart = getCart();
    if (cart.items.length === 0) {
      checkoutContent.innerHTML = '<p>Your cart is empty. <a href="plp.html">Add items</a> to continue.</p>';
    } else {
      const total = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
      checkoutContent.innerHTML = `
        <div class="summary">
          <p><strong>Total due:</strong> $${total.toFixed(2)}</p>
          <form id="checkout-form" method="POST" action="thankyou.html">
            <h3>Shipping Information</h3>
            <div class="form-group">
              <label for="name">Full Name *</label>
              <input id="name" name="name" required placeholder="Jane Doe" />
            </div>
            <div class="form-group">
              <label for="email">Email *</label>
              <input id="email" name="email" type="email" required placeholder="jane@example.com" />
            </div>
            <div class="form-group">
              <label for="phone">Phone Number *</label>
              <input id="phone" name="phone" required placeholder="+1 234 567 8900" />
            </div>
            <div class="form-group">
              <label for="addressLine1">Address Line 1 *</label>
              <input id="addressLine1" name="addressLine1" required placeholder="123 Main Street" />
            </div>
            <div class="form-group">
              <label for="addressLine2">Address Line 2</label>
              <input id="addressLine2" name="addressLine2" placeholder="Apt 4B" />
            </div>
            <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label for="city">City *</label>
                <input id="city" name="city" required placeholder="New York" />
              </div>
              <div>
                <label for="state">State *</label>
                <input id="state" name="state" required placeholder="NY" />
              </div>
            </div>
            <div class="form-group">
              <label for="postalCode">Postal Code *</label>
              <input id="postalCode" name="postalCode" required placeholder="10001" />
            </div>
            <h3 style="margin-top:24px;">Payment Method *</h3>
            <div class="form-group" style="display:flex;flex-direction:column;gap:8px;">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="radio" name="paymentMethod" value="Card" required />
                <span>Credit/Debit Card</span>
              </label>
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="radio" name="paymentMethod" value="UPI" required />
                <span>UPI</span>
              </label>
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="radio" name="paymentMethod" value="COD" required />
                <span>Cash on Delivery (COD)</span>
              </label>
            </div>
            <button class="button primary" type="submit" style="margin-top:16px;">Place Order</button>
          </form>
        </div>
      `;

      // Handle checkout form submission
      const checkoutForm = document.getElementById('checkout-form');
      if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const formData = new FormData(checkoutForm);
          const orderId = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
          const total = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
          
          // Save order to localStorage
          const order = {
            id: orderId,
            revenue: Number(total.toFixed(2)),
            products: cart.items.map(item => ({
              productId: item.productId,
              productName: item.productName,
              price: item.price,
              qty: item.qty
            })),
            customerName: formData.get('name'),
            email: formData.get('email'),
            shippingAddress: {
              addressLine1: formData.get('addressLine1'),
              addressLine2: formData.get('addressLine2') || '',
              city: formData.get('city'),
              state: formData.get('state'),
              postalCode: formData.get('postalCode'),
              phone: formData.get('phone')
            },
            paymentMethod: formData.get('paymentMethod'),
            createdAt: new Date().toISOString()
          };
          
          localStorage.setItem('shopkart_order_' + orderId, JSON.stringify(order));
          
          // Clear cart
          saveCart({ items: [] });
          updateCartBadge(0);
          
          // Redirect to thankyou page
          window.location.href = `thankyou.html?orderId=${orderId}`;
        });
      }
    }
  }

  // Render thankyou page
  const orderSummary = document.getElementById('order-summary');
  if (orderSummary) {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    if (orderId) {
      const orderData = localStorage.getItem('shopkart_order_' + orderId);
      if (orderData) {
        const order = JSON.parse(orderData);
        orderSummary.innerHTML = `
          <h3>Order Summary</h3>
          <p><strong>Order ID:</strong> ${order.id}</p>
          <p><strong>Customer:</strong> ${order.customerName}</p>
          <p><strong>Email:</strong> ${order.email}</p>
          <p><strong>Total:</strong> $${order.revenue.toFixed(2)}</p>
          <h4 style="margin-top:20px;">Items Ordered</h4>
          <ul>
            ${order.products.map(p => `<li>${p.productName} — Qty ${p.qty} — $${(p.price * p.qty).toFixed(2)}</li>`).join('')}
          </ul>
          ${order.shippingAddress ? `
            <h4 style="margin-top:20px;">Shipping Address</h4>
            <p>
              ${order.shippingAddress.addressLine1}<br/>
              ${order.shippingAddress.addressLine2 ? order.shippingAddress.addressLine2 + '<br/>' : ''}
              ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br/>
              Phone: ${order.shippingAddress.phone}
            </p>
          ` : ''}
          ${order.paymentMethod ? `
            <h4 style="margin-top:20px;">Payment Method</h4>
            <p>${order.paymentMethod}</p>
          ` : ''}
        `;
      } else {
        orderSummary.innerHTML = '<p>Order not found.</p>';
      }
    } else {
      orderSummary.innerHTML = '<p>No order ID provided.</p>';
    }
  }

  // Search form submission
  const searchForm = document.querySelector('.search');
  if (searchForm && searchForm.tagName === 'FORM') {
    searchForm.addEventListener('submit', (e) => {
      const input = searchForm.querySelector('input[name="q"]');
      if (!input || !input.value.trim()) {
        e.preventDefault();
        return false;
      }
      // Form will submit naturally to plp.html?q=...
    });
  }

  // Hero Carousel
  const carousel = document.querySelector('.hero-carousel');
  if (carousel) {
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.dot');
    let currentSlide = 0;
    let carouselInterval;

    const showSlide = (index) => {
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
      currentSlide = index;
    };

    const nextSlide = () => {
      const next = (currentSlide + 1) % slides.length;
      showSlide(next);
    };

    const startCarousel = () => {
      carouselInterval = setInterval(nextSlide, 5000);
    };

    const stopCarousel = () => {
      if (carouselInterval) {
        clearInterval(carouselInterval);
      }
    };

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        stopCarousel();
        showSlide(index);
        startCarousel();
      });
    });

    carousel.addEventListener('mouseenter', stopCarousel);
    carousel.addEventListener('mouseleave', startCarousel);

    const loadSlideImage = (index) => {
      const slide = slides[index];
      if (slide && !slide.dataset.loaded) {
        const bgImage = slide.style.backgroundImage;
        if (bgImage && bgImage.includes('url')) {
          const img = new Image();
          img.src = bgImage.match(/url\(['"]?([^'"]+)['"]?\)/)[1];
          img.onload = () => {
            slide.dataset.loaded = 'true';
          };
        }
      }
    };

    loadSlideImage(0);
    slides.forEach((slide, index) => {
      if (index > 0) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              loadSlideImage(index);
              observer.unobserve(entry.target);
            }
          });
        }, { rootMargin: '50px' });
        observer.observe(slide);
      }
    });

    slides.forEach((slide) => {
      const bgImage = slide.style.backgroundImage;
      if (bgImage && bgImage.includes('url')) {
        const img = new Image();
        const imageUrl = bgImage.match(/url\(['"]?([^'"]+)['"]?\)/)[1];
        img.onerror = () => {
          const fallback = slide.dataset.fallback;
          if (fallback) {
            slide.style.backgroundImage = `url('${fallback}')`;
          }
        };
        img.src = imageUrl;
      }
    });

    startCarousel();
  }
});
