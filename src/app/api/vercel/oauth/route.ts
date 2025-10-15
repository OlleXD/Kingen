import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateVercelToken } from '@/lib/vercel/client'

/**
 * Handle Vercel OAuth callback
 * User is redirected here after authorizing Fenro on Vercel
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const state = searchParams.get('state') // Contains websiteId
  const error = searchParams.get('error')
  
  // Handle OAuth error
  if (error) {
    return NextResponse.redirect(
      new URL(`/dashboard?error=vercel_oauth_failed&message=${error}`, request.url)
    )
  }
  
  // Validate required parameters
  if (!code || !state) {
    return NextResponse.redirect(
      new URL('/dashboard?error=invalid_oauth_response', request.url)
    )
  }
  
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.redirect(
        new URL('/login?error=unauthorized', request.url)
      )
    }
    
    // Exchange code for access token
    const tokenResponse = await fetch('https://api.vercel.com/v2/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.VERCEL_CLIENT_ID || '',
        client_secret: process.env.VERCEL_CLIENT_SECRET || '',
        code,
        redirect_uri: process.env.VERCEL_REDIRECT_URI || '',
      }),
    })
    
    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.text()
      console.error('Token exchange failed:', errorData)
      return NextResponse.redirect(
        new URL('/dashboard?error=token_exchange_failed', request.url)
      )
    }
    
    const tokenData = await tokenResponse.json()
    const accessToken = tokenData.access_token
    
    // Validate the token
    const isValid = await validateVercelToken(accessToken)
    if (!isValid) {
      return NextResponse.redirect(
        new URL('/dashboard?error=invalid_token', request.url)
      )
    }
    
    // Extract websiteId from state
    const websiteId = state
    
    // Update website with Vercel access token
    const { error: updateError } = await supabase
      .from('websites')
      .update({
        vercel_access_token: accessToken,
        updated_at: new Date().toISOString(),
      })
      .eq('id', websiteId)
      .eq('owner_id', user.id) // Security: ensure user owns this website
    
    if (updateError) {
      console.error('Failed to save Vercel token:', updateError)
      return NextResponse.redirect(
        new URL('/dashboard?error=save_token_failed', request.url)
      )
    }
    
    // Success! Redirect back to hemsida page
    return NextResponse.redirect(
      new URL(`/dashboard/${websiteId}/hemsida?success=vercel_connected`, request.url)
    )
  } catch (error) {
    console.error('OAuth callback error:', error)
    return NextResponse.redirect(
      new URL('/dashboard?error=oauth_callback_failed', request.url)
    )
  }
}

