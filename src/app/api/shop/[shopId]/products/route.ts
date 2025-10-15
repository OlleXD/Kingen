import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Public API endpoint to fetch products for a shop
 * This is called by the embeddable shop.js script
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { shopId: string } }
) {
  try {
    const { shopId } = params
    
    // Create Supabase client (no auth required for public endpoint)
    const supabase = await createClient()
    
    // Find website by shop ID
    const { data: website, error: websiteError } = await supabase
      .from('websites')
      .select('id')
      .eq('fenro_shop_id', shopId)
      .single()
    
    if (websiteError || !website) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404 }
      )
    }
    
    // Fetch active products for this website
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .eq('website_id', website.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
    
    if (productsError) {
      console.error('Error fetching products:', productsError)
      return NextResponse.json(
        { error: 'Failed to fetch products' },
        { status: 500 }
      )
    }
    
    // Return products with CORS headers
    return NextResponse.json(
      { products: products || [] },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    )
  } catch (error) {
    console.error('Products API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Handle CORS preflight
export async function OPTIONS() {
  return NextResponse.json(
    {},
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  )
}

