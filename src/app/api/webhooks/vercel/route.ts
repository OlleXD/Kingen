import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Webhook endpoint for Vercel deployment notifications
 * Vercel will call this endpoint when deployment status changes
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, payload } = body
    
    if (!type || !payload) {
      return NextResponse.json(
        { error: 'Invalid webhook payload' },
        { status: 400 }
      )
    }
    
    const supabase = await createClient()
    
    // Handle different Vercel webhook events
    switch (type) {
      case 'deployment.created':
        console.log('Deployment created:', payload.deployment.id)
        // Find our deployment record by Vercel deployment ID
        await supabase
          .from('deployments')
          .update({ 
            status: 'queued',
            deployment_url: `https://${payload.deployment.url}`,
          })
          .eq('vercel_deployment_id', payload.deployment.id)
        break
        
      case 'deployment.building':
        console.log('Deployment building:', payload.deployment.id)
        await supabase
          .from('deployments')
          .update({ status: 'building' })
          .eq('vercel_deployment_id', payload.deployment.id)
        break
        
      case 'deployment.ready':
        console.log('Deployment ready:', payload.deployment.id)
        
        // Get deployment to find website
        const { data: deployment } = await supabase
          .from('deployments')
          .select('website_id')
          .eq('vercel_deployment_id', payload.deployment.id)
          .single()
        
        if (deployment) {
          // Update deployment status
          await supabase
            .from('deployments')
            .update({ 
              status: 'ready',
              completed_at: new Date().toISOString(),
              deployment_url: `https://${payload.deployment.url}`,
            })
            .eq('vercel_deployment_id', payload.deployment.id)
          
          // Update website status
          await supabase
            .from('websites')
            .update({ 
              deployment_status: 'live',
              vercel_deployment_url: `https://${payload.deployment.url}`,
            })
            .eq('id', deployment.website_id)
        }
        break
        
      case 'deployment.error':
        console.log('Deployment error:', payload.deployment.id)
        
        // Get deployment to find website
        const { data: errorDeployment } = await supabase
          .from('deployments')
          .select('website_id')
          .eq('vercel_deployment_id', payload.deployment.id)
          .single()
        
        if (errorDeployment) {
          // Update deployment status
          await supabase
            .from('deployments')
            .update({ 
              status: 'error',
              error_message: payload.deployment.errorMessage || 'Deployment failed',
              completed_at: new Date().toISOString(),
            })
            .eq('vercel_deployment_id', payload.deployment.id)
          
          // Update website status
          await supabase
            .from('websites')
            .update({ deployment_status: 'error' })
            .eq('id', errorDeployment.website_id)
        }
        break
        
      case 'deployment.cancelled':
        console.log('Deployment cancelled:', payload.deployment.id)
        await supabase
          .from('deployments')
          .update({ 
            status: 'cancelled',
            completed_at: new Date().toISOString(),
          })
          .eq('vercel_deployment_id', payload.deployment.id)
        break
        
      default:
        console.log('Unknown Vercel webhook event:', type)
    }
    
    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Vercel webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

// Verify webhook signature (optional but recommended)
function verifyWebhookSignature(request: NextRequest): boolean {
  // TODO: Implement signature verification using Vercel webhook secret
  // const signature = request.headers.get('x-vercel-signature')
  // const secret = process.env.VERCEL_WEBHOOK_SECRET
  // ... verify signature
  return true
}

