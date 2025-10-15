/**
 * Vercel API Client
 * Handles deployment and project management via Vercel API
 */

export type VercelDeployment = {
  id: string
  url: string
  state: 'BUILDING' | 'READY' | 'ERROR' | 'QUEUED' | 'CANCELED'
  readyState: 'BUILDING' | 'READY' | 'ERROR' | 'QUEUED' | 'CANCELED'
  created: number
}

export type VercelProject = {
  id: string
  name: string
  framework: string
  createdAt: number
}

export class VercelClient {
  private accessToken: string
  private baseUrl = 'https://api.vercel.com'
  
  constructor(accessToken: string) {
    this.accessToken = accessToken
  }
  
  /**
   * Create a new Vercel project
   */
  async createProject(name: string, framework: string = 'nextjs'): Promise<VercelProject | null> {
    try {
      const response = await fetch(`${this.baseUrl}/v9/projects`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          framework,
          environmentVariables: []
        }),
      })
      
      if (!response.ok) {
        const error = await response.text()
        console.error('Vercel project creation failed:', error)
        return null
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error creating Vercel project:', error)
      return null
    }
  }
  
  /**
   * Deploy from a GitHub repository
   */
  async deployFromGitHub(
    projectId: string,
    repoUrl: string,
    branch: string = 'main'
  ): Promise<VercelDeployment | null> {
    try {
      // Extract owner and repo from GitHub URL
      const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
      if (!match) {
        console.error('Invalid GitHub URL')
        return null
      }
      
      const [, owner, repo] = match
      
      const response = await fetch(`${this.baseUrl}/v13/deployments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: projectId,
          gitSource: {
            type: 'github',
            repo: `${owner}/${repo.replace('.git', '')}`,
            ref: branch,
          },
          target: 'production'
        }),
      })
      
      if (!response.ok) {
        const error = await response.text()
        console.error('Vercel deployment failed:', error)
        return null
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error deploying from GitHub:', error)
      return null
    }
  }
  
  /**
   * Deploy from files (for ZIP uploads)
   */
  async deployFromFiles(
    projectName: string,
    files: Record<string, string> // path -> content
  ): Promise<VercelDeployment | null> {
    try {
      // Convert files to Vercel's format
      const filesArray = Object.entries(files).map(([path, content]) => ({
        file: path,
        data: Buffer.from(content).toString('base64'),
      }))
      
      const response = await fetch(`${this.baseUrl}/v13/deployments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: projectName,
          files: filesArray,
          target: 'production'
        }),
      })
      
      if (!response.ok) {
        const error = await response.text()
        console.error('Vercel deployment failed:', error)
        return null
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error deploying files:', error)
      return null
    }
  }
  
  /**
   * Get deployment status
   */
  async getDeployment(deploymentId: string): Promise<VercelDeployment | null> {
    try {
      const response = await fetch(`${this.baseUrl}/v13/deployments/${deploymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      })
      
      if (!response.ok) {
        return null
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error getting deployment:', error)
      return null
    }
  }
  
  /**
   * List all projects
   */
  async listProjects(): Promise<VercelProject[]> {
    try {
      const response = await fetch(`${this.baseUrl}/v9/projects`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      })
      
      if (!response.ok) {
        return []
      }
      
      const data = await response.json()
      return data.projects || []
    } catch (error) {
      console.error('Error listing projects:', error)
      return []
    }
  }
  
  /**
   * Delete a project
   */
  async deleteProject(projectId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v9/projects/${projectId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      })
      
      return response.ok
    } catch (error) {
      console.error('Error deleting project:', error)
      return false
    }
  }
  
  /**
   * Add environment variable to project
   */
  async addEnvironmentVariable(
    projectId: string,
    key: string,
    value: string,
    target: string[] = ['production', 'preview', 'development']
  ): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v10/projects/${projectId}/env`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          value,
          target,
          type: 'encrypted'
        }),
      })
      
      return response.ok
    } catch (error) {
      console.error('Error adding environment variable:', error)
      return false
    }
  }
  
  /**
   * Add custom domain to project
   */
  async addDomain(projectId: string, domain: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v9/projects/${projectId}/domains`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: domain,
        }),
      })
      
      return response.ok
    } catch (error) {
      console.error('Error adding domain:', error)
      return false
    }
  }
  
  /**
   * Get deployment logs
   */
  async getDeploymentLogs(deploymentId: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/v2/deployments/${deploymentId}/events`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      })
      
      if (!response.ok) {
        return []
      }
      
      const data = await response.json()
      return data.events?.map((e: any) => e.text || '') || []
    } catch (error) {
      console.error('Error getting deployment logs:', error)
      return []
    }
  }
}

/**
 * Validate Vercel access token
 */
export async function validateVercelToken(token: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.vercel.com/v2/user', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    
    return response.ok
  } catch (error) {
    return false
  }
}

/**
 * Generate Vercel OAuth URL
 */
export function getVercelOAuthUrl(clientId: string, redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
  })
  
  return `https://vercel.com/integrations/fenro/new?${params.toString()}`
}

