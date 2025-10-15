import { createClient } from './client'

const BUCKET_NAME = 'website-uploads'

export type UploadResult = {
  success: boolean
  path?: string
  error?: string
  fileSize?: number
}

/**
 * Initialize the storage bucket for website uploads
 * This should be called once during setup
 */
export async function initializeBucket() {
  const supabase = createClient()
  
  // Create bucket if it doesn't exist
  const { data: buckets } = await supabase.storage.listBuckets()
  const bucketExists = buckets?.some(b => b.name === BUCKET_NAME)
  
  if (!bucketExists) {
    await supabase.storage.createBucket(BUCKET_NAME, {
      public: false,
      fileSizeLimit: 104857600, // 100MB limit
    })
  }
}

/**
 * Upload a ZIP file to Supabase Storage
 */
export async function uploadZipFile(
  websiteId: string,
  file: File
): Promise<UploadResult> {
  try {
    const supabase = createClient()
    
    // Validate file type
    if (!file.name.endsWith('.zip')) {
      return {
        success: false,
        error: 'Endast ZIP-filer är tillåtna'
      }
    }
    
    // Validate file size (max 100MB)
    const maxSize = 100 * 1024 * 1024
    if (file.size > maxSize) {
      return {
        success: false,
        error: 'Filen är för stor. Max storlek är 100MB'
      }
    }
    
    // Create path: websites/{websiteId}/uploads/{timestamp}-{filename}
    const timestamp = Date.now()
    const filePath = `websites/${websiteId}/uploads/${timestamp}-${file.name}`
    
    // Upload file
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) {
      console.error('Upload error:', error)
      return {
        success: false,
        error: `Upload misslyckades: ${error.message}`
      }
    }
    
    return {
      success: true,
      path: data.path,
      fileSize: file.size
    }
  } catch (error) {
    console.error('Upload exception:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Okänt fel'
    }
  }
}

/**
 * Download a ZIP file from storage
 */
export async function downloadZipFile(filePath: string): Promise<Blob | null> {
  try {
    const supabase = createClient()
    
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .download(filePath)
    
    if (error) {
      console.error('Download error:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Download exception:', error)
    return null
  }
}

/**
 * Get a public URL for a file (with signed URL for private buckets)
 */
export async function getFileUrl(filePath: string, expiresIn: number = 3600): Promise<string | null> {
  try {
    const supabase = createClient()
    
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(filePath, expiresIn)
    
    if (error) {
      console.error('URL generation error:', error)
      return null
    }
    
    return data.signedUrl
  } catch (error) {
    console.error('URL generation exception:', error)
    return null
  }
}

/**
 * Delete a file from storage
 */
export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    const supabase = createClient()
    
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath])
    
    if (error) {
      console.error('Delete error:', error)
      return false
    }
    
    return true
  } catch (error) {
    console.error('Delete exception:', error)
    return false
  }
}

/**
 * List all files for a website
 */
export async function listWebsiteFiles(websiteId: string) {
  try {
    const supabase = createClient()
    
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list(`websites/${websiteId}/uploads`)
    
    if (error) {
      console.error('List error:', error)
      return []
    }
    
    return data || []
  } catch (error) {
    console.error('List exception:', error)
    return []
  }
}

/**
 * Extract and validate ZIP file metadata
 * This is a client-side validation before upload
 */
export async function validateZipFile(file: File): Promise<{ 
  valid: boolean
  error?: string
  fileCount?: number
}> {
  try {
    // Basic validation
    if (!file.name.endsWith('.zip')) {
      return {
        valid: false,
        error: 'Filen måste vara en ZIP-fil'
      }
    }
    
    const maxSize = 100 * 1024 * 1024 // 100MB
    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'Filen är för stor (max 100MB)'
      }
    }
    
    if (file.size === 0) {
      return {
        valid: false,
        error: 'Filen är tom'
      }
    }
    
    // For more advanced validation, we would use JSZip here
    // but for now, basic checks are sufficient
    
    return {
      valid: true
    }
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Valideringsfel'
    }
  }
}

