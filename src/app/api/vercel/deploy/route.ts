import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { VercelClient } from '@/lib/vercel/client'

export const maxDuration = 60 // Allow up to 60 seconds for deployment

/**
 * Trigger a deployment to Vercel
 * Supports both GitHub and ZIP file deployments
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { websiteId, deploymentType } = body
    
    if (!websiteId || !deploymentType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Get website and verify ownership
    const { data: website, error: websiteError } = await supabase
      .from('websites')
      .select('*')
      .eq('id', websiteId)
      .single()
    
    if (websiteError || !website) {
      return NextResponse.json(
        { error: 'Website not found' },
        { status: 404 }
      )
    }
    
    // Verify user has access (owner or admin)
    const { data: member } = await supabase
      .from('website_members')
      .select('role')
      .eq('website_id', websiteId)
      .eq('user_id', user.id)
      .single()
    
    if (!member || !['owner', 'admin'].includes(member.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }
    
    // Check if Vercel is connected
    if (!website.vercel_access_token) {
      return NextResponse.json(
        { error: 'Vercel account not connected' },
        { status: 400 }
      )
    }
    
    // Initialize Vercel client
    const vercelClient = new VercelClient(website.vercel_access_token)
    
    // Create deployment record
    const { data: deployment, error: deploymentError } = await supabase
      .from('deployments')
      .insert([
        {
          website_id: websiteId,
          status: 'pending',
        }
      ])
      .select()
      .single()
    
    if (deploymentError) {
      return NextResponse.json(
        { error: 'Failed to create deployment record' },
        { status: 500 }
      )
    }
    
    // Update website status
    await supabase
      .from('websites')
      .update({ deployment_status: 'deploying' })
      .eq('id', websiteId)
    
    let vercelDeployment
    
    try {
      if (deploymentType === 'github' && website.github_repo_url) {
        // Deploy from GitHub
        const { branch = 'main' } = body
        
        // Create or get project
        let projectId = website.vercel_project_id
        if (!projectId) {
          const project = await vercelClient.createProject(
            `fenro-${websiteId.substring(0, 8)}`,
            'nextjs'
          )
          if (!project) {
            throw new Error('Failed to create Vercel project')
          }
          projectId = project.id
          
          // Save project ID
          await supabase
            .from('websites')
            .update({ vercel_project_id: projectId })
            .eq('id', websiteId)
        }
        
        // Deploy from GitHub
        vercelDeployment = await vercelClient.deployFromGitHub(
          projectId,
          website.github_repo_url,
          branch
        )
      } else if (deploymentType === 'zip' && website.project_files) {
        // Deploy from ZIP (files already extracted and stored)
        const projectName = `fenro-${websiteId.substring(0, 8)}`
        vercelDeployment = await vercelClient.deployFromFiles(
          projectName,
          website.project_files as Record<string, string>
        )
      } else {
        throw new Error('Invalid deployment type or missing data')
      }
      
      if (!vercelDeployment) {
        throw new Error('Deployment failed')
      }
      
      // Update deployment record
      await supabase
        .from('deployments')
        .update({
          vercel_deployment_id: vercelDeployment.id,
          status: 'building',
          deployment_url: `https://${vercelDeployment.url}`,
        })
        .eq('id', deployment.id)
      
      // Update website
      await supabase
        .from('websites')
        .update({
          vercel_deployment_url: `https://${vercelDeployment.url}`,
          deployment_status: 'deploying',
        })
        .eq('id', websiteId)
      
      return NextResponse.json({
        success: true,
        deploymentId: deployment.id,
        vercelDeploymentId: vercelDeployment.id,
        url: `https://${vercelDeployment.url}`,
      })
    } catch (deployError) {
      // Update deployment with error
      await supabase
        .from('deployments')
        .update({
          status: 'error',
          error_message: deployError instanceof Error ? deployError.message : 'Unknown error',
        })
        .eq('id', deployment.id)
      
      await supabase
        .from('websites')
        .update({ deployment_status: 'error' })
        .eq('id', websiteId)
      
      throw deployError
    }
  } catch (error) {
    console.error('Deployment error:', error)
    return NextResponse.json(
      { 
        error: 'Deployment failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

/**
 * Get deployment status
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    const deploymentId = searchParams.get('deploymentId')
    
    if (!deploymentId) {
      return NextResponse.json(
        { error: 'Missing deploymentId' },
        { status: 400 }
      )
    }
    
    // Get deployment
    const { data: deployment, error } = await supabase
      .from('deployments')
      .select('*, websites(vercel_access_token)')
      .eq('id', deploymentId)
      .single()
    
    if (error || !deployment) {
      return NextResponse.json(
        { error: 'Deployment not found' },
        { status: 404 }
      )
    }
    
    // If we have a Vercel deployment ID, fetch latest status
    if (deployment.vercel_deployment_id && deployment.websites?.vercel_access_token) {
      const vercelClient = new VercelClient(deployment.websites.vercel_access_token)
      const vercelDeployment = await vercelClient.getDeployment(deployment.vercel_deployment_id)
      
      if (vercelDeployment) {
        // Update our record if status changed
        const newStatus = vercelDeployment.readyState === 'READY' ? 'ready' :
                         vercelDeployment.readyState === 'ERROR' ? 'error' :
                         vercelDeployment.readyState === 'BUILDING' ? 'building' :
                         'pending'
        
        if (newStatus !== deployment.status) {
          await supabase
            .from('deployments')
            .update({ 
              status: newStatus,
              completed_at: newStatus === 'ready' || newStatus === 'error' ? new Date().toISOString() : null
            })
            .eq('id', deploymentId)
          
          // Also update website status
          await supabase
            .from('websites')
            .update({ 
              deployment_status: newStatus === 'ready' ? 'live' : newStatus
            })
            .eq('id', deployment.website_id)
        }
        
        return NextResponse.json({
          id: deployment.id,
          status: newStatus,
          url: deployment.deployment_url,
          vercelStatus: vercelDeployment.readyState,
        })
      }
    }
    
    return NextResponse.json({
      id: deployment.id,
      status: deployment.status,
      url: deployment.deployment_url,
    })
  } catch (error) {
    console.error('Get deployment status error:', error)
    return NextResponse.json(
      { error: 'Failed to get deployment status' },
      { status: 500 }
    )
  }
}

