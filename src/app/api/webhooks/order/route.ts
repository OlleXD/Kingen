import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Webhook endpoint for order notifications
 * This can be called by external payment processors or the shop.js script
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderId, event, data } = body
    
    if (!orderId || !event) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    const supabase = await createClient()
    
    // Handle different event types
    switch (event) {
      case 'order.created':
        // Order was created (already handled in checkout API)
        console.log('Order created webhook:', orderId)
        break
        
      case 'order.paid':
        // Update order status to paid
        await supabase
          .from('website_orders')
          .update({ 
            status: 'paid',
            payment_id: data?.payment_id,
            payment_method: data?.payment_method,
          })
          .eq('id', orderId)
        break
        
      case 'order.shipped':
        // Update order status to shipped
        await supabase
          .from('website_orders')
          .update({ status: 'shipped' })
          .eq('id', orderId)
        break
        
      case 'order.delivered':
        // Update order status to delivered
        await supabase
          .from('website_orders')
          .update({ status: 'delivered' })
          .eq('id', orderId)
        break
        
      case 'order.cancelled':
        // Update order status to cancelled
        await supabase
          .from('website_orders')
          .update({ 
            status: 'cancelled',
            notes: data?.reason || 'Cancelled by customer'
          })
          .eq('id', orderId)
        break
        
      default:
        console.log('Unknown webhook event:', event)
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Order webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

