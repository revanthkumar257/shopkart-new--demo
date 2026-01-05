# ShopKart Static Site - S3 Ready

This folder contains a fully static version of the ShopKart marketplace, ready for AWS S3 Static Website Hosting.

## Structure

- `index.html` - Home page
- `plp.html` - Product listing page
- `pdp.html` - Product detail page (dynamic via URL params)
- `cart.html` - Shopping cart
- `checkout.html` - Checkout page
- `thankyou.html` - Order confirmation
- `account.html`, `login.html`, `signup.html` - Account pages
- `styles.css` - All styles
- `client.js` - Client-side JavaScript (cart management, analytics)
- `adl-utils.js` - Adobe Data Layer utilities
- `images/` - All product and asset images

## Adobe Data Layer

✅ **Fully Preserved and Validated**

- Every page initializes `window.adobeDataLayer` before any analytics scripts
- Every page pushes exactly **one** `pageView` event on load
- Page names follow format: `ShopKart:PageName`
- All required fields present: `event`, `page`, `custData`, `timestamp`
- No duplicate pageView events
- Site section: `ShopKart` (not Aurora)

## Deployment to S3

1. Upload all contents of this folder to your S3 bucket
2. Enable Static Website Hosting
3. Set Index document: `index.html`
4. Set Error document: `index.html` (for SPA-like routing)
5. Configure bucket policy for public read access

## Features

- ✅ Fully static (no backend required)
- ✅ Cart stored in localStorage
- ✅ All navigation links work
- ✅ Adobe Analytics ready
- ✅ Responsive design preserved
- ✅ All product data embedded
- ✅ All paths are relative (S3 compatible)

## Testing Adobe Data Layer

After deployment, open browser console and run:

```javascript
// Check pageView events
adobeDataLayer.getAllPushes().filter(e => e.event === "pageView")

// Should return exactly one result per page load

// Check page metadata
adobeDataLayer.getState().page

// Should return current page information
```

## Notes

- Login/Signup forms are disabled (static mode)
- Cart persists in localStorage across sessions
- Product detail pages use URL parameters (`?id=product-id`)
- All paths are relative (S3 compatible)
- No Node.js or server runtime required
