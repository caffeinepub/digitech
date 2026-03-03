# DigiTech

## Current State
New project. No existing backend or frontend code.

## Requested Changes (Diff)

### Add
- Digital product marketplace where sellers can upload and sell digital products
- Product types supported: audio files, ebooks, PDFs, music, videos, photos, blogs, and other digital files
- Product listings with title, description, price, category, and file upload
- Shopping cart functionality (add to cart, remove, view cart)
- Checkout and purchase flow integrated with Stripe global payment gateway
- User authentication (buyers and sellers)
- Seller dashboard to manage their products (upload, edit, delete)
- Buyer dashboard to view purchased/downloaded products
- Product detail pages with buy/add-to-cart buttons
- Product catalog/browse page with category filters and search
- Blog section where blog posts can be listed and read
- AI-powered product recommendation section (featured/recommended products based on category browsing)
- File delivery: after purchase, buyer can download the digital product
- Admin/seller can set product metadata: title, description, price, category, thumbnail image

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - User profiles (seller/buyer roles)
   - Product data model: id, title, description, price, category, fileId (blob), thumbnailId (blob), sellerId, createdAt
   - Cart model: userId -> list of productIds + quantities
   - Order model: id, buyerId, items, totalPrice, status, createdAt
   - Blog post model: id, title, content, authorId, createdAt
   - CRUD for products (sellers only)
   - CRUD for blog posts
   - Cart operations: add, remove, get
   - Order creation and retrieval
   - Stripe payment integration
   - File access control: only buyers of a product can download it

2. Frontend:
   - Landing/home page with hero, featured products, categories
   - Product catalog page with search and category filter
   - Product detail page with buy now / add to cart
   - Shopping cart sidebar/page
   - Checkout page (Stripe)
   - Seller dashboard: upload product, manage listings
   - Buyer dashboard: purchased products, download links
   - Blog listing and blog post detail pages
   - Auth pages (login/signup)
   - Navigation with cart icon and user menu
