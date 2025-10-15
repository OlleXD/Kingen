"use client"

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from './AuthContext'

export type Website = {
  id: string
  name: string
  description: string | null
  domain: string | null
  owner_id: string
  owner_email?: string | null
  owner_name?: string | null
  settings: any
  // Hosting & deployment fields
  deployment_type?: 'zip' | 'github' | 'template' | null
  github_repo_url?: string | null
  vercel_project_id?: string | null
  vercel_deployment_url?: string | null
  vercel_access_token?: string | null
  deployment_status?: 'pending' | 'deploying' | 'live' | 'error'
  project_files?: any
  fenro_shop_id?: string | null
  created_at: string
  updated_at: string
}

export type WebsiteMember = {
  id: string
  website_id: string
  user_id: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
  invited_by: string | null
  created_at: string
}

type WebsiteContextType = {
  websites: Website[]
  currentWebsite: Website | null
  setCurrentWebsite: (website: Website | null) => void
  loading: boolean
  refreshWebsites: () => Promise<void>
  createWebsite: (name: string, description?: string) => Promise<Website | null>
  updateWebsite: (id: string, updates: Partial<Website>) => Promise<boolean>
  deleteWebsite: (id: string) => Promise<boolean>
  // Member management
  getWebsiteMembers: (websiteId: string) => Promise<WebsiteMember[]>
  addMember: (websiteId: string, email: string, role: string) => Promise<boolean>
  removeMember: (websiteId: string, userId: string) => Promise<boolean>
  updateMemberRole: (websiteId: string, userId: string, role: string) => Promise<boolean>
}

const WebsiteContext = createContext<WebsiteContextType | undefined>(undefined)

export function WebsiteProvider({ children }: { children: React.ReactNode }) {
  const [websites, setWebsites] = useState<Website[]>([])
  const [currentWebsite, setCurrentWebsite] = useState<Website | null>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const supabase = createClient()

  const refreshWebsites = async () => {
    if (!user) {
      setWebsites([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      // First, ensure the user has a profile
      const { data: existingProfile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()

      if (profileError && profileError.code === 'PGRST116') {
        // Profile doesn't exist, create it
        const { error: createProfileError } = await supabase
          .from('profiles')
          .insert([
            {
              id: user.id,
              email: user.email || '',
              full_name: user.user_metadata?.full_name || null,
              avatar_url: user.user_metadata?.avatar_url || null,
            },
          ])

        if (createProfileError) {
          console.error('Error creating profile:', createProfileError)
          setWebsites([])
          setLoading(false)
          return
        }
      } else if (profileError) {
        console.error('Error checking profile:', profileError)
        setWebsites([])
        setLoading(false)
        return
      }

      // Now fetch websites with owner info
      const { data, error } = await supabase
        .from('websites')
        .select(`
          *,
          owner:owner_id (
            email,
            full_name
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Format websites with owner info
      const formattedWebsites = data?.map(w => ({
        ...w,
        owner_email: (w.owner as any)?.email || null,
        owner_name: (w.owner as any)?.full_name || null,
      })) || []

      setWebsites(formattedWebsites)
      
      // Set first website as current if none selected
      if (!currentWebsite && data && data.length > 0) {
        setCurrentWebsite(data[0])
      }
    } catch (error) {
      console.error('Error fetching websites:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      console.error('Error message:', error?.message)
      console.error('Error code:', error?.code)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshWebsites()
  }, [user])

  const createWebsite = async (name: string, description?: string) => {
    if (!user) return null

    try {
      console.log('Creating website for user:', user.id)
      console.log('User email:', user.email)
      
      // First, ensure the user has a profile
      console.log('Checking if profile exists...')
      const { data: existingProfile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()

      console.log('Profile check result:', { existingProfile, profileError })

      if (profileError && profileError.code === 'PGRST116') {
        // Profile doesn't exist, create it
        console.log('Creating new profile...')
        const { error: createProfileError } = await supabase
          .from('profiles')
          .insert([
            {
              id: user.id,
              email: user.email || '',
              full_name: user.user_metadata?.full_name || null,
              avatar_url: user.user_metadata?.avatar_url || null,
            },
          ])

        console.log('Profile creation result:', { createProfileError })

        if (createProfileError) {
          console.error('Error creating profile:', createProfileError)
          throw createProfileError
        }
      } else if (profileError) {
        console.error('Error checking profile:', profileError)
        throw profileError
      }

      // Now create the website
      console.log('Creating website...')
      const { data, error } = await supabase
        .from('websites')
        .insert([
          {
            name,
            description: description || null,
            owner_id: user.id,
          },
        ])
        .select()
        .single()

      console.log('Website creation result:', { data, error })

      if (error) throw error

      // Add owner as member with owner role
      if (data) {
        console.log('Adding owner as member...')
        const { error: memberError } = await supabase.from('website_members').insert([
          {
            website_id: data.id,
            user_id: user.id,
            role: 'owner',
          },
        ])

        console.log('Member creation result:', { memberError })

        if (memberError) {
          console.error('Error adding owner as member:', memberError)
          // Don't throw here, website was created successfully
        }
      }

      await refreshWebsites()
      return data
    } catch (error) {
      console.error('Error creating website:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      console.error('Error message:', error?.message)
      console.error('Error code:', error?.code)
      return null
    }
  }

  const updateWebsite = async (id: string, updates: Partial<Website>) => {
    try {
      const { error } = await supabase
        .from('websites')
        .update(updates)
        .eq('id', id)

      if (error) throw error

      await refreshWebsites()
      return true
    } catch (error) {
      console.error('Error updating website:', error)
      return false
    }
  }

  const deleteWebsite = async (id: string) => {
    try {
      const { error } = await supabase.from('websites').delete().eq('id', id)

      if (error) throw error

      await refreshWebsites()
      if (currentWebsite?.id === id) {
        setCurrentWebsite(null)
      }
      return true
    } catch (error) {
      console.error('Error deleting website:', error)
      return false
    }
  }

  const getWebsiteMembers = async (websiteId: string) => {
    try {
      const { data, error } = await supabase
        .from('website_members')
        .select('*, profiles(email, full_name)')
        .eq('website_id', websiteId)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching website members:', error)
      return []
    }
  }

  const addMember = async (websiteId: string, email: string, role: string) => {
    if (!user) return false

    try {
      // First, find the user by email
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single()

      if (profileError || !profile) {
        console.error('User not found')
        return false
      }

      // Add member
      const { error } = await supabase.from('website_members').insert([
        {
          website_id: websiteId,
          user_id: profile.id,
          role: role as any,
          invited_by: user.id,
        },
      ])

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error adding member:', error)
      return false
    }
  }

  const removeMember = async (websiteId: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('website_members')
        .delete()
        .eq('website_id', websiteId)
        .eq('user_id', userId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error removing member:', error)
      return false
    }
  }

  const updateMemberRole = async (
    websiteId: string,
    userId: string,
    role: string
  ) => {
    try {
      const { error } = await supabase
        .from('website_members')
        .update({ role: role as any })
        .eq('website_id', websiteId)
        .eq('user_id', userId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error updating member role:', error)
      return false
    }
  }

  const value = {
    websites,
    currentWebsite,
    setCurrentWebsite,
    loading,
    refreshWebsites,
    createWebsite,
    updateWebsite,
    deleteWebsite,
    getWebsiteMembers,
    addMember,
    removeMember,
    updateMemberRole,
  }

  return (
    <WebsiteContext.Provider value={value}>{children}</WebsiteContext.Provider>
  )
}

export function useWebsite() {
  const context = useContext(WebsiteContext)
  if (context === undefined) {
    throw new Error('useWebsite must be used within a WebsiteProvider')
  }
  return context
}



