# Fenro + Supabase - Quick Start Guide

## 🚀 Getting Started (5 Minutes)

### 1. Set Up Supabase (One Time)

**Create a Supabase project:**
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Name it "fenro" and create it

**Run the database schema:**
1. Click "SQL Editor" in sidebar
2. Copy everything from `supabase-schema.sql` file in your project
3. Paste in SQL Editor and click "Run"

**Get your credentials:**
1. Go to "Project Settings" → "API"
2. Copy the "Project URL"
3. Copy the "anon public" key

**Add to your project:**
1. Create a file named `.env.local` in your project root
2. Add:
```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. Restart Your Dev Server

```bash
# Stop current server (Ctrl+C)
npm run dev
```

### 3. Test It Out!

1. Go to `http://localhost:3000/signup`
2. Create an account
3. You'll be redirected to create your first website!

---

## 🏗️ What Was Built For You

### ✅ Complete Authentication System
- **Login** (`/login`) - Email/password + Google OAuth
- **Signup** (`/signup`) - User registration with auto-profile creation
- **Logout** - Anywhere in the app
- **Protected Routes** - Middleware automatically redirects unauthenticated users

### ✅ Multi-Tenant Website Management
- **Website Selector** (`/websites`) - Create, select, and manage websites
- **Multi-Website Support** - Each user can have unlimited websites
- **Team Collaboration** - Add members to websites with different roles

### ✅ Role-Based Permissions
- **Owner** - Full control, can delete website
- **Admin** - Manage settings, add/remove members
- **Editor** - Manage products, orders, customers
- **Viewer** - Read-only access

### ✅ Database Architecture
- **profiles** - User information
- **websites** - Website/store information
- **website_members** - Team members and their roles
- **products** - Product catalog (per website)
- **customers** - Customer database (per website)
- **orders** - Order management (per website)

### ✅ Automatic Security (Row Level Security)
- Users can only access their own websites
- Team members can only see websites they're added to
- Role-based data access automatically enforced
- No SQL injection vulnerabilities

---

## 🎮 How to Use the System

### Creating Your First Website

```typescript
// This is already implemented in /websites page
const { createWebsite } = useWebsite()
const website = await createWebsite("My Store", "Optional description")
```

### Switching Between Websites

```typescript
const { websites, currentWebsite, setCurrentWebsite } = useWebsite()

// Show website selector
websites.map(website => (
  <div onClick={() => setCurrentWebsite(website)}>
    {website.name}
  </div>
))
```

### Adding Team Members

```typescript
const { addMember } = useWebsite()
await addMember(websiteId, "user@example.com", "editor")
```

### Managing Products (Example for Next Steps)

```typescript
import { createClient } from '@/lib/supabase/client'
import { useWebsite } from '@/contexts/WebsiteContext'

const { currentWebsite } = useWebsite()
const supabase = createClient()

// Create product
const { data, error } = await supabase
  .from('products')
  .insert([{
    website_id: currentWebsite.id,
    name: "T-Shirt",
    price: 299,
    stock: 100,
    category: "Clothing",
    status: "active"
  }])

// Get all products for current website
const { data: products } = await supabase
  .from('products')
  .select('*')
  .eq('website_id', currentWebsite.id)
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── auth/callback/route.ts     # OAuth callback handler
│   ├── login/page.tsx              # Login page
│   ├── signup/page.tsx             # Signup page
│   ├── websites/page.tsx           # Website selector/manager
│   └── dashboard/                  # Your existing dashboard
├── contexts/
│   ├── AuthContext.tsx             # Auth state management
│   └── WebsiteContext.tsx          # Website & team management
└── lib/
    └── supabase/
        ├── client.ts               # Browser client
        ├── server.ts               # Server client
        └── middleware.ts           # Auth middleware

middleware.ts                       # Route protection
supabase-schema.sql                # Database schema
```

---

## 🔑 Key Contexts & Hooks

### useAuth()
```typescript
const { user, session, loading, signOut } = useAuth()

// user: Current logged-in user
// session: Supabase session
// loading: Auth loading state
// signOut(): Log out function
```

### useWebsite()
```typescript
const {
  websites,           // All user's websites
  currentWebsite,     // Currently selected website
  setCurrentWebsite,  // Switch website
  loading,            // Loading state
  createWebsite,      // Create new website
  updateWebsite,      // Update website
  deleteWebsite,      // Delete website
  getWebsiteMembers,  // Get team members
  addMember,          // Add team member
  removeMember,       // Remove team member
  updateMemberRole,   // Change member role
} = useWebsite()
```

---

## 🎯 Next Steps - Connect Dashboard to Supabase

Your dashboard currently uses mock data. Here's how to connect it to Supabase:

### 1. Update Products Page

```typescript
// src/app/dashboard/produkter/page.tsx
"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useWebsite } from "@/contexts/WebsiteContext"

export default function ProdukterPage() {
  const { currentWebsite } = useWebsite()
  const supabase = createClient()
  const [products, setProducts] = useState([])

  useEffect(() => {
    if (!currentWebsite) return
    
    async function loadProducts() {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('website_id', currentWebsite.id)
      
      setProducts(data || [])
    }
    
    loadProducts()
  }, [currentWebsite])

  // Rest of your component...
}
```

### 2. Update Customers Page
Similar pattern - filter by `currentWebsite.id`

### 3. Update Orders Page
Same approach for orders

---

## 🔒 Security Features

### Automatic Protection
- ✅ All routes except `/`, `/login`, `/signup` require authentication
- ✅ Middleware redirects unauthenticated users to `/login`
- ✅ Row Level Security prevents unauthorized data access
- ✅ User can only see websites they own or are members of

### Role Permissions (Automatic)
The database enforces these automatically:
- Only **owners** can delete websites
- **Owners** and **admins** can manage team members
- **Owners**, **admins**, and **editors** can manage products/orders/customers
- **Viewers** can only read data

---

## 🐛 Common Issues & Solutions

### "Can't connect to Supabase"
✅ Check `.env.local` has correct credentials
✅ Restart dev server after adding env variables

### "Forbidden" or "Row Level Security" errors
✅ Make sure you're logged in
✅ Make sure you've selected a website (`currentWebsite` exists)
✅ Check user has correct role for the action

### "Website not found"
✅ Go to `/websites` to create or select a website first
✅ Make sure `currentWebsite` is set before accessing dashboard

---

## 📊 Database Schema Overview

```
profiles (extends auth.users)
  ├── id (references auth.users)
  ├── email
  ├── full_name
  └── avatar_url

websites
  ├── id
  ├── name
  ├── description
  ├── domain
  ├── owner_id (references profiles)
  └── settings

website_members (junction table)
  ├── id
  ├── website_id (references websites)
  ├── user_id (references profiles)
  ├── role (owner/admin/editor/viewer)
  └── invited_by

products
  ├── id
  ├── website_id (references websites)
  ├── name, description, price, stock
  └── category, status, images

customers
  ├── id
  ├── website_id (references websites)
  ├── name, email, phone, address
  └── total_spent, order_count

orders
  ├── id
  ├── website_id (references websites)
  ├── customer_id (references customers)
  ├── order_number, status, total
  └── items, shipping_address
```

---

## 🎉 You're All Set!

Your Fenro app now has:
- ✅ User authentication
- ✅ Multi-website management
- ✅ Team collaboration
- ✅ Role-based permissions
- ✅ Secure database with automatic RLS

**Start by:**
1. Creating a Supabase project
2. Running the SQL schema
3. Adding your `.env.local` file
4. Testing signup and website creation!

For detailed setup instructions, see `SUPABASE_SETUP_GUIDE.md`



