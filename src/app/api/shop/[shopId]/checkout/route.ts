import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Public API endpoint to handle checkout
 * Creates an order in the database when a customer completes purchase
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { shopId: string } }
) {
  try {
    const { shopId } = params
    const body = await request.json()
    
    const { customer_email, customer_name, customer_phone, items, total, shipping_address } = body
    
    // Validate required fields
    if (!customer_email || !customer_name || !items || !total) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Create Supabase client
    const supabase = await createClient()
    
    // Find website by shop ID
    const { data: website, error: websiteError } = await supabase
      .from('websites')
      .select('id, name')
      .eq('fenro_shop_id', shopId)
      .single()
    
    if (websiteError || !website) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404 }
      )
    }
    
    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    
    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    const shipping_cost = 0 // TODO: Calculate shipping
    const tax = subtotal * 0.25 // 25% Swedish VAT
    
    // Create order
    const { data: order, error: orderError } = await supabase
      .from('website_orders')
      .insert([
        {
          website_id: website.id,
          order_number: orderNumber,
          customer_email,
          customer_name,
          customer_phone,
          shipping_address: shipping_address || null,
          items,
          subtotal,
          shipping_cost,
          tax,
          total,
          status: 'pending',
        }
      ])
      .select()
      .single()
    
    if (orderError) {
      console.error('Error creating order:', orderError)
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      )
    }
    
    // Update product stock
    for (const item of items) {
      const { data: product } = await supabase
        .from('products')
        .select('stock')
        .eq('id', item.id)
        .single()
      
      if (product && product.stock > 0) {
        await supabase
          .from('products')
          .update({ stock: Math.max(0, product.stock - item.quantity) })
          .eq('id', item.id)
      }
    }
    
    // Update analytics
    const today = new Date().toISOString().split('T')[0]
    const { data: analytics } = await supabase
      .from('website_analytics')
      .select('*')
      .eq('website_id', website.id)
      .eq('date', today)
      .single()
    
    if (analytics) {
      await supabase
        .from('website_analytics')
        .update({
          conversions: analytics.conversions + 1,
          revenue: Number(analytics.revenue) + Number(total),
        })
        .eq('id', analytics.id)
    } else {
      await supabase
        .from('website_analytics')
        .insert([
          {
            website_id: website.id,
            date: today,
            conversions: 1,
            revenue: total,
          }
        ])
    }
    
    // TODO: Send confirmation email to customer
    // TODO: Send notification to shop owner
    
    return NextResponse.json(
      {
        success: true,
        orderNumber,
        orderId: order.id,
        message: 'Order created successfully'
      },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    )
  } catch (error) {
    console.error('Checkout API error:', error)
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
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  )
}

