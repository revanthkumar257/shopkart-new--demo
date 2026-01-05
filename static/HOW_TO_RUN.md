# How to Run the Static Site

## Option 1: Open Directly in Browser (Quick Test)

1. Navigate to the `static/` folder
2. Double-click `index.html`
3. The site will open in your default browser

**Note:** Some features (like localStorage) work better with a local server.

---

## Option 2: Use a Simple HTTP Server (Recommended)

### Using Python (if installed):
```bash
cd static
python -m http.server 8000
```
Then open: http://localhost:8000

### Using Node.js (if installed):
```bash
cd static
npx http-server -p 8000
```
Then open: http://localhost:8000

### Using PHP (if installed):
```bash
cd static
php -S localhost:8000
```
Then open: http://localhost:8000

---

## Option 3: Deploy to AWS S3 (Production)

1. **Create an S3 bucket** (or use existing)
2. **Upload all contents** of the `static/` folder to the bucket root
3. **Enable Static Website Hosting:**
   - Go to bucket → Properties → Static website hosting
   - Enable static website hosting
   - Index document: `index.html`
   - Error document: `index.html`
4. **Set bucket policy** for public read access:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
       }
     ]
   }
   ```
5. **Access your site** via the S3 website endpoint:
   - Format: `http://YOUR-BUCKET-NAME.s3-website-REGION.amazonaws.com`
   - Or use CloudFront for HTTPS

---

## Testing Adobe Data Layer

After opening the site, open browser console (F12) and run:

```javascript
// Check pageView events (should be exactly 1)
adobeDataLayer.getAllPushes().filter(e => e.event === "pageView")

// Check current page info
adobeDataLayer.getState().page

// View all pushes
adobeDataLayer.getAllPushes()
```

---

## Troubleshooting

- **Cart not working?** Make sure you're using a local server (not file://)
- **Images not loading?** Check that `images/` folder is in the same directory
- **Links broken?** Verify all HTML files are in the same directory
