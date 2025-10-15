# Fenro Hosting Setup Guide

## 🚀 Overview

This guide will help you set up the complete hosting functionality for Fenro, allowing users to upload their websites, deploy to Vercel, and integrate e-commerce features.

## 📋 Prerequisites

1. **Supabase Project** - Already set up
2. **Vercel Account** - For OAuth integration
3. **Environment Variables** - Configure in `.env.local`

## 🔧 Step 1: Update Database Schema

Run the updated `supabase-schema.sql` in your Supabase SQL Editor:

1. Go to your Supabase Dashboard
2. Click "SQL Editor"
3. Copy the entire contents of `supabase-schema.sql`
4. Paste and run

This will add:
- New columns to `websites` table (deployment_type, vercel_project_id, etc.)
- `deployments` table for tracking deployments
- `website_orders` table for customer orders
- `website_analytics` table for analytics

## 🔑 Step 2: Create Vercel OAuth App

1. Go to [Vercel Integrations](https://vercel.com/dashboard/integrations)
2. Click "Create an Integration"
3. Fill in the details:
   - **Name**: Fenro
   - **Description**: Website hosting platform
   - **Redirect URL**: `http://localhost:3000/api/vercel/oauth` (or your domain)
4. Note down the **Client ID** and **Client Secret**

## 📦 Step 3: Configure Environment Variables

Create `.env.local` file in your project root:

```env
# Supabase (you already have these)
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Vercel Integration (NEW)
VERCEL_CLIENT_ID=your_vercel_oauth_client_id
VERCEL_CLIENT_SECRET=your_vercel_oauth_secret
VERCEL_REDIRECT_URI=http://localhost:3000/api/vercel/oauth
NEXT_PUBLIC_VERCEL_CLIENT_ID=your_vercel_oauth_client_id

# Fenro Domain
NEXT_PUBLIC_FENRO_DOMAIN=http://localhost:3000
```

## 🗄️ Step 4: Create Supabase Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Create a new bucket named `website-uploads`
3. Set it as **Private**
4. Set max file size to **100MB**

Or run this SQL in Supabase SQL Editor:

```sql
-- This is handled automatically by the storage.ts library
-- But you can manually create it if needed
```

## 🧪 Step 5: Test the Setup

1. **Restart your dev server**:
   ```bash
   npm run dev
   ```

2. **Navigate to Dashboard → Hemsida**

3. **Test Vercel Connection**:
   - Click "Koppla Vercel"
   - Authorize Fenro in Vercel
   - Should redirect back with success message

4. **Test ZIP Upload**:
   - Click "Ladda upp ZIP"
   - Upload a sample website ZIP file
   - Should see upload progress and success

5. **Test Deployment**:
   - After connecting Vercel and uploading/connecting GitHub
   - Click "Deploya till Vercel"
   - Watch deployment status update in real-time

## 🛍️ Step 6: Test Shop Integration

1. **Add some products**:
   - Go to Dashboard → Produkter
   - Add a few test products

2. **Get integration code**:
   - Go to Dashboard → Hemsida
   - Copy the shop integration code

3. **Test on a simple HTML page**:
   ```html
   <!DOCTYPE html>
   <html>
   <head>
       <title>Test Shop</title>
   </head>
   <body>
       <h1>My Test Shop</h1>
       
       <!-- Paste the integration code here -->
       <script src="http://localhost:3000/shop.js" data-shop-id="YOUR_SHOP_ID"></script>
       <div id="fenro-products"></div>
       <div id="fenro-cart"></div>
   </body>
   </html>
   ```

4. **Test checkout flow**:
   - Add products to cart
   - Go through checkout
   - Check Dashboard → Ordrar for new order

## 📊 Features Implemented

### ✅ Phase 1: Database & File Upload
- [x] Extended websites table with deployment fields
- [x] Created deployments, website_orders, and website_analytics tables
- [x] File upload system with Supabase Storage

### ✅ Phase 2: Vercel Integration
- [x] Vercel API client
- [x] OAuth authentication flow
- [x] Deployment trigger system

### ✅ Phase 3: Upload Interface
- [x] ZIP file upload component
- [x] GitHub repo selector
- [x] Updated Hemsida page with hosting UI

### ✅ Phase 4: Shop Script
- [x] Embeddable shop.js script
- [x] Product API endpoint
- [x] Checkout API endpoint

### ✅ Phase 5: Webhooks & Real-time
- [x] Vercel webhook handler
- [x] Order webhook handler
- [x] Real-time subscriptions for deployment updates

## 🔄 User Flow

1. User logs in → Goes to Dashboard → Hemsida
2. Clicks "Koppla Vercel" → Authorizes Fenro
3. Either:
   - Uploads ZIP file with their website, OR
   - Connects GitHub repository
4. Clicks "Deploya till Vercel"
5. Deployment starts → Status updates in real-time
6. Once live, user gets deployment URL
7. User copies shop integration code
8. Adds code to their website
9. Products from Fenro appear on their site
10. Customer makes purchase → Order appears in Fenro dashboard

## 🎯 Next Steps (Optional Enhancements)

### Visual Text Editor (Phase 5)
Not yet implemented. Would allow users to click and edit text directly on their live site.

### Enhanced Analytics
- Track page views from user websites
- Conversion funnels
- Revenue reporting

### Payment Integration
- Stripe/Klarna integration for actual payments
- Automatic payout to users

### Custom Domains
- Allow users to connect their own domains
- Automatic SSL certificate management via Vercel

## 🐛 Troubleshooting

### Vercel OAuth not working
- Check VERCEL_CLIENT_ID and VERCEL_CLIENT_SECRET are correct
- Verify redirect URI matches exactly in Vercel dashboard

### ZIP upload fails
- Ensure Supabase Storage bucket exists
- Check file size is under 100MB
- Verify bucket permissions

### Deployment fails
- Check Vercel access token is valid
- Verify user has proper permissions
- Check Vercel API errors in console

### Shop script not loading products
- Verify FENRO_SHOP_ID is correct
- Check CORS headers in API responses
- Ensure products are marked as "active"

## 📞 Support

For issues or questions, check:
- Supabase logs for database errors
- Browser console for client errors
- Server logs for API errors

## Now you have to:

1. **Update your `.env.local` file** with Vercel credentials
2. **Run the updated SQL schema** in Supabase
3. **Create the Storage bucket** in Supabase
4. **Restart your dev server**
5. **Test the complete flow** from upload to deployment

Happy hosting! 🎉

