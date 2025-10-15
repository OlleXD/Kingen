# Fenro Supabase Integration Setup Guide

This guide will walk you through setting up Supabase for your Fenro application step-by-step.

## 📋 Table of Contents
1. [Create Supabase Project](#1-create-supabase-project)
2. [Set Up Database](#2-set-up-database)
3. [Configure Authentication](#3-configure-authentication)
4. [Set Up Environment Variables](#4-set-up-environment-variables)
5. [Test the Integration](#5-test-the-integration)
6. [Understanding the Architecture](#6-understanding-the-architecture)

---

## 1. Create Supabase Project

### Step 1.1: Sign Up for Supabase
1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Start your project"**
3. Sign up with GitHub, Google, or email

### Step 1.2: Create a New Project
1. Click **"New Project"**
2. Fill in the details:
   - **Name**: `fenro` (or your preferred name)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users (e.g., Europe North for Sweden)
3. Click **"Create new project"**
4. Wait 2-3 minutes for the project to be set up

---

## 2. Set Up Database

### Step 2.1: Run the Schema SQL
1. In your Supabase dashboard, go to the **SQL Editor** (left sidebar)
2. Click **"New query"**
3. Open the file `supabase-schema.sql` in your project
4. Copy the entire contents
5. Paste it into the SQL Editor
6. Click **"Run"** (or press Ctrl+Enter / Cmd+Enter)
7. You should see "Success. No rows returned" message

### Step 2.2: Verify Tables Were Created
1. Go to **"Table Editor"** in the left sidebar
2. You should see these tables:
   - `profiles`
   - `websites`
   - `website_members`
   - `products`
   - `customers`
   - `orders`

---

## 3. Configure Authentication

### Step 3.1: Configure Email Authentication
1. Go to **"Authentication"** → **"Providers"** in the left sidebar
2. **Email** should already be enabled by default
3. Under **Email Provider Settings**:
   - ✅ Enable Email provider
   - ✅ Confirm email (optional - disable for testing)

### Step 3.2: Set Up Google OAuth (Optional but Recommended)
1. Still in **"Authentication"** → **"Providers"**
2. Click on **"Google"**
3. Enable Google provider
4. You'll need to:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URIs:
     ```
     https://[YOUR_PROJECT_REF].supabase.co/auth/v1/callback
     ```
   - Copy the Client ID and Client Secret
   - Paste them in Supabase
5. Save the settings

### Step 3.3: Configure Site URL
1. Go to **"Authentication"** → **"URL Configuration"**
2. Set **Site URL** to:
   - Development: `http://localhost:3000`
   - Production: `https://your-domain.com`
3. Add **Redirect URLs**:
   ```
   http://localhost:3000/auth/callback
   https://your-domain.com/auth/callback
   ```

---

## 4. Set Up Environment Variables

### Step 4.1: Get Your Supabase Credentials
1. Go to **"Project Settings"** (gear icon in sidebar)
2. Click on **"API"** in the left menu
3. You'll see:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (very long string)

### Step 4.2: Create .env.local File
1. In your project root, create a file named `.env.local`
2. Add the following (replace with your actual values):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

3. **IMPORTANT**: Never commit this file to Git. It's already in `.gitignore`

### Step 4.3: Restart Your Development Server
```bash
# Stop the current server (Ctrl+C)
npm run dev
```

---

## 5. Test the Integration

### Step 5.1: Test User Registration
1. Go to `http://localhost:3000/signup`
2. Fill in the form:
   - Full Name: Test User
   - Email: test@example.com
   - Password: password123
3. Click "Skapa konto"
4. You should be redirected to `/dashboard`

### Step 5.2: Verify in Supabase
1. Go to **"Authentication"** → **"Users"** in Supabase dashboard
2. You should see your new user listed
3. Go to **"Table Editor"** → **"profiles"**
4. You should see a profile created automatically

### Step 5.3: Test Website Creation
1. In your app, click **"Skapa Webbplats"** button
2. Enter:
   - Name: My Test Store
   - Description: A test website
3. Click **"Skapa Webbplats"**
4. You should be redirected to the dashboard

### Step 5.4: Verify in Database
1. Go to **"Table Editor"** → **"websites"**
2. You should see your new website
3. Go to **"website_members"** table
4. You should see yourself as a member with role="owner"

---

## 6. Understanding the Architecture

### Multi-Tenant System
Your Fenro app is now a multi-tenant SaaS platform where:
- **Users** can create multiple **Websites**
- Each **Website** has **Members** with different roles
- Each **Website** has its own **Products**, **Orders**, and **Customers**

### User Roles
- **owner**: Full control, can delete website, manage all members
- **admin**: Can manage website, add/remove members (except owner)
- **editor**: Can manage products, orders, customers
- **viewer**: Read-only access

### Row Level Security (RLS)
Supabase automatically enforces security:
- Users can only see their own websites (owned or member of)
- Only owners and admins can update website settings
- Only owners can delete websites
- Members can only access data for websites they belong to

### Key Features Implemented

✅ **Authentication**
- Email/password signup and login
- Google OAuth (when configured)
- Automatic profile creation
- Session management

✅ **Website Management**
- Create websites
- Select active website
- Delete websites
- Multi-website support per user

✅ **Team Collaboration**
- Add members by email
- Assign roles (owner, admin, editor, viewer)
- Remove members
- Change member roles

✅ **Data Isolation**
- Each website has isolated data
- Products, orders, customers are website-specific
- Automatic filtering by current website

---

## 🎯 Next Steps

Now you need to update the dashboard pages to use real Supabase data instead of mock data. You can:

1. **Update Dashboard**: Show real stats from Supabase
2. **Products Page**: Connect to `products` table
3. **Orders Page**: Connect to `orders` table
4. **Customers Page**: Connect to `customers` table
5. **Team Page**: Use website_members data

---

## 🐛 Troubleshooting

### "Failed to fetch" errors
- Check your `.env.local` file has correct credentials
- Restart your dev server after adding env variables

### "User already registered" error
- Email is already in use
- Check Supabase dashboard → Authentication → Users
- Delete the user or use a different email

### Tables not found
- Re-run the `supabase-schema.sql` in SQL Editor
- Check Table Editor to verify tables exist

### Row Level Security errors
- The policies are automatically applied
- Make sure you're logged in
- Check browser console for detailed error messages

---

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js Integration](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)

---

## ✅ Checklist

- [ ] Created Supabase project
- [ ] Ran database schema SQL
- [ ] Configured authentication providers
- [ ] Added environment variables to `.env.local`
- [ ] Restarted development server
- [ ] Tested user signup
- [ ] Tested website creation
- [ ] Verified data in Supabase dashboard

---

**You're now ready to build with Supabase! 🚀**



