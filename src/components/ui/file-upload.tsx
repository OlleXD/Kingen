"use client"

import { useState, useCallback } from "react"
import { Upload, X, FileArchive, Loader2 } from "lucide-react"
import { Button } from "./button"
import { cn } from "@/lib/utils"

type FileUploadProps = {
  onFileSelect: (file: File) => void
  onUpload: (file: File) => Promise<void>
  accept?: string
  maxSize?: number
  disabled?: boolean
  className?: string
}

export function FileUpload({
  onFileSelect,
  onUpload,
  accept = ".zip",
  maxSize = 100 * 1024 * 1024, // 100MB default
  disabled = false,
  className,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const validateFile = (file: File): string | null => {
    // Check file type
    if (accept && !file.name.endsWith(accept.replace(".", ""))) {
      return `Endast ${accept}-filer är tillåtna`
    }

    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024))
      return `Filen är för stor. Max storlek är ${maxSizeMB}MB`
    }

    if (file.size === 0) {
      return "Filen är tom"
    }

    return null
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      setError(null)

      if (disabled) return

      const files = e.dataTransfer.files
      if (files && files[0]) {
        const file = files[0]
        const validationError = validateFile(file)
        
        if (validationError) {
          setError(validationError)
          return
        }

        setSelectedFile(file)
        onFileSelect(file)
      }
    },
    [disabled, onFileSelect, accept, maxSize]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      e.preventDefault()
      setError(null)

      if (disabled) return

      const files = e.target.files
      if (files && files[0]) {
        const file = files[0]
        const validationError = validateFile(file)
        
        if (validationError) {
          setError(validationError)
          return
        }

        setSelectedFile(file)
        onFileSelect(file)
      }
    },
    [disabled, onFileSelect, accept, maxSize]
  )

  const handleUploadClick = async () => {
    if (!selectedFile || uploading) return

    setUploading(true)
    setError(null)
    setProgress(0)

    try {
      // Simulate progress (in real implementation, use upload progress events)
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + 10
        })
      }, 200)

      await onUpload(selectedFile)
      
      clearInterval(progressInterval)
      setProgress(100)
      
      // Reset after success
      setTimeout(() => {
        setSelectedFile(null)
        setProgress(0)
      }, 1000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload misslyckades")
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = () => {
    setSelectedFile(null)
    setError(null)
    setProgress(0)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i]
  }

  return (
    <div className={cn("w-full", className)}>
      <form
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className="relative"
      >
        <input
          type="file"
          id="file-upload"
          accept={accept}
          onChange={handleChange}
          disabled={disabled || uploading}
          className="hidden"
        />
        
        <label
          htmlFor="file-upload"
          className={cn(
            "flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
            dragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 bg-muted/30 hover:bg-muted/50",
            disabled && "opacity-50 cursor-not-allowed",
            uploading && "cursor-wait"
          )}
        >
          {selectedFile ? (
            <div className="flex flex-col items-center space-y-4 p-6">
              <FileArchive className="h-12 w-12 text-primary" />
              <div className="text-center space-y-2">
                <p className="text-sm font-medium">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              
              {uploading ? (
                <div className="w-full max-w-xs space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      Laddar upp... {progress}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={handleUploadClick}
                    disabled={disabled}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Ladda upp
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRemove}
                    disabled={disabled}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Ta bort
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4 p-6">
              <Upload className="h-12 w-12 text-muted-foreground" />
              <div className="text-center space-y-2">
                <p className="text-sm font-medium">
                  Dra och släpp din fil här
                </p>
                <p className="text-xs text-muted-foreground">
                  eller klicka för att välja fil
                </p>
                <p className="text-xs text-muted-foreground">
                  Max storlek: {Math.round(maxSize / (1024 * 1024))}MB
                </p>
              </div>
            </div>
          )}
        </label>
      </form>
      
      {error && (
        <div className="mt-2 text-sm text-destructive">
          {error}
        </div>
      )}
    </div>
  )
}

