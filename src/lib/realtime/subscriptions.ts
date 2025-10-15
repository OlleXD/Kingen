"use client"

import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel } from '@supabase/supabase-js'

/**
 * Subscribe to new orders for a website
 */
export function subscribeToOrders(
  websiteId: string,
  onNewOrder: (order: any) => void
): RealtimeChannel {
  const supabase = createClient()
  
  const channel = supabase
    .channel(`orders:${websiteId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'website_orders',
        filter: `website_id=eq.${websiteId}`,
      },
      (payload) => {
        console.log('New order received:', payload.new)
        onNewOrder(payload.new)
      }
    )
    .subscribe()
  
  return channel
}

/**
 * Subscribe to order status updates
 */
export function subscribeToOrderUpdates(
  websiteId: string,
  onOrderUpdate: (order: any) => void
): RealtimeChannel {
  const supabase = createClient()
  
  const channel = supabase
    .channel(`order-updates:${websiteId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'website_orders',
        filter: `website_id=eq.${websiteId}`,
      },
      (payload) => {
        console.log('Order updated:', payload.new)
        onOrderUpdate(payload.new)
      }
    )
    .subscribe()
  
  return channel
}

/**
 * Subscribe to deployment status changes
 */
export function subscribeToDeployments(
  websiteId: string,
  onDeploymentUpdate: (deployment: any) => void
): RealtimeChannel {
  const supabase = createClient()
  
  const channel = supabase
    .channel(`deployments:${websiteId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'deployments',
        filter: `website_id=eq.${websiteId}`,
      },
      (payload) => {
        console.log('Deployment update:', payload.new || payload.old)
        onDeploymentUpdate(payload.new || payload.old)
      }
    )
    .subscribe()
  
  return channel
}

/**
 * Subscribe to analytics updates
 */
export function subscribeToAnalytics(
  websiteId: string,
  onAnalyticsUpdate: (analytics: any) => void
): RealtimeChannel {
  const supabase = createClient()
  
  const channel = supabase
    .channel(`analytics:${websiteId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'website_analytics',
        filter: `website_id=eq.${websiteId}`,
      },
      (payload) => {
        console.log('Analytics update:', payload.new || payload.old)
        onAnalyticsUpdate(payload.new || payload.old)
      }
    )
    .subscribe()
  
  return channel
}

/**
 * Subscribe to product changes (for live preview)
 */
export function subscribeToProducts(
  websiteId: string,
  onProductChange: (product: any, event: 'INSERT' | 'UPDATE' | 'DELETE') => void
): RealtimeChannel {
  const supabase = createClient()
  
  const channel = supabase
    .channel(`products:${websiteId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'products',
        filter: `website_id=eq.${websiteId}`,
      },
      (payload) => {
        console.log('Product change:', payload.eventType, payload.new || payload.old)
        onProductChange(
          payload.new || payload.old,
          payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE'
        )
      }
    )
    .subscribe()
  
  return channel
}

/**
 * Unsubscribe from a channel
 */
export function unsubscribe(channel: RealtimeChannel) {
  channel.unsubscribe()
}

/**
 * Subscribe to all website changes
 */
export function subscribeToWebsite(
  websiteId: string,
  callbacks: {
    onNewOrder?: (order: any) => void
    onOrderUpdate?: (order: any) => void
    onDeploymentUpdate?: (deployment: any) => void
    onAnalyticsUpdate?: (analytics: any) => void
    onProductChange?: (product: any, event: 'INSERT' | 'UPDATE' | 'DELETE') => void
  }
): RealtimeChannel[] {
  const channels: RealtimeChannel[] = []
  
  if (callbacks.onNewOrder) {
    channels.push(subscribeToOrders(websiteId, callbacks.onNewOrder))
  }
  
  if (callbacks.onOrderUpdate) {
    channels.push(subscribeToOrderUpdates(websiteId, callbacks.onOrderUpdate))
  }
  
  if (callbacks.onDeploymentUpdate) {
    channels.push(subscribeToDeployments(websiteId, callbacks.onDeploymentUpdate))
  }
  
  if (callbacks.onAnalyticsUpdate) {
    channels.push(subscribeToAnalytics(websiteId, callbacks.onAnalyticsUpdate))
  }
  
  if (callbacks.onProductChange) {
    channels.push(subscribeToProducts(websiteId, callbacks.onProductChange))
  }
  
  return channels
}

/**
 * Unsubscribe from all channels
 */
export function unsubscribeAll(channels: RealtimeChannel[]) {
  channels.forEach(channel => channel.unsubscribe())
}

