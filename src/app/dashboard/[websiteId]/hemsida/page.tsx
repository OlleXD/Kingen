"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Eye, Globe, Palette, Settings2, Type, Upload, Link2, Loader2, CheckCircle2, XCircle, Copy } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { FileUpload } from "@/components/ui/file-upload"
import { GitHubRepoSelector } from "@/components/ui/github-repo-selector"
import { uploadZipFile } from "@/lib/supabase/storage"
import { createClient } from "@/lib/supabase/client"
import { getVercelOAuthUrl } from "@/lib/vercel/client"
import { subscribeToDeployments } from "@/lib/realtime/subscriptions"
import type { RealtimeChannel } from "@supabase/supabase-js"

export default function HemsidaPage() {
  const params = useParams()
  const router = useRouter()
  const websiteId = params.websiteId as string
  const supabase = createClient()
  
  const [selectedTemplate, setSelectedTemplate] = useState("modern")
  const [websiteSettings, setWebsiteSettings] = useState({
    title: "Fenro Butik",
    description: "Välkommen till vår webbutik",
    primaryColor: "#000000",
    secondaryColor: "#ffffff",
    font: "Inter",
  })
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)
  
  // New hosting states
  const [website, setWebsite] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [deploying, setDeploying] = useState(false)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [deploymentChannel, setDeploymentChannel] = useState<RealtimeChannel | null>(null)

  const templates = [
    {
      id: "modern",
      name: "Modern E-handel",
      description: "En stilren och modern mall för e-handel",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop",
      category: "E-handel",
    },
    {
      id: "minimal",
      name: "Minimalistisk",
      description: "Enkel och ren design med fokus på produkterna",
      image: "https://images.unsplash.com/photo-1487014679447-9f8336841d58?w=400&h=300&fit=crop",
      category: "E-handel",
    },
    {
      id: "creative",
      name: "Kreativ",
      description: "Perfekt för kreativa företag och designers",
      image: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&h=300&fit=crop",
      category: "Kreativ",
    },
  ]

  // Load website data
  useEffect(() => {
    async function loadWebsite() {
      const { data, error } = await supabase
        .from('websites')
        .select('*')
        .eq('id', websiteId)
        .single()
      
      if (error) {
        console.error('Error loading website:', error)
      } else {
        setWebsite(data)
      }
      setLoading(false)
    }
    
    loadWebsite()
  }, [websiteId])
  
  // Subscribe to deployment updates
  useEffect(() => {
    if (!websiteId) return
    
    const channel = subscribeToDeployments(websiteId, (deployment) => {
      console.log('Deployment update:', deployment)
      if (deployment.status === 'ready' || deployment.status === 'error') {
        setDeploying(false)
        // Reload website data
        supabase
          .from('websites')
          .select('*')
          .eq('id', websiteId)
          .single()
          .then(({ data }) => {
            if (data) setWebsite(data)
          })
      }
    })
    
    setDeploymentChannel(channel)
    
    return () => {
      channel.unsubscribe()
    }
  }, [websiteId])
  
  // Connect Vercel account
  const handleConnectVercel = () => {
    const clientId = process.env.NEXT_PUBLIC_VERCEL_CLIENT_ID || 'YOUR_CLIENT_ID'
    const redirectUri = `${window.location.origin}/api/vercel/oauth`
    const state = websiteId // Pass websiteId as state
    
    const oauthUrl = getVercelOAuthUrl(clientId, redirectUri, state)
    window.location.href = oauthUrl
  }
  
  // Handle ZIP file upload
  const handleFileSelect = (file: File) => {
    console.log('File selected:', file.name)
  }
  
  const handleUpload = async (file: File) => {
    try {
      const result = await uploadZipFile(websiteId, file)
      
      if (!result.success) {
        throw new Error(result.error || 'Upload failed')
      }
      
      // Update website with file path
      await supabase
        .from('websites')
        .update({
          deployment_type: 'zip',
          project_files: { zipPath: result.path },
        })
        .eq('id', websiteId)
      
      setUploadDialogOpen(false)
      alert('Fil uppladdad! Klicka på "Deploya" för att publicera.')
      
      // Reload website
      const { data } = await supabase
        .from('websites')
        .select('*')
        .eq('id', websiteId)
        .single()
      if (data) setWebsite(data)
    } catch (error) {
      console.error('Upload error:', error)
      alert(error instanceof Error ? error.message : 'Upload misslyckades')
    }
  }
  
  // Handle GitHub repo connection
  const handleGitHubConnect = async (repoUrl: string, branch: string) => {
    try {
      await supabase
        .from('websites')
        .update({
          deployment_type: 'github',
          github_repo_url: repoUrl,
        })
        .eq('id', websiteId)
      
      alert('GitHub-repo kopplat!')
      
      // Reload website
      const { data } = await supabase
        .from('websites')
        .select('*')
        .eq('id', websiteId)
        .single()
      if (data) setWebsite(data)
    } catch (error) {
      console.error('GitHub connect error:', error)
      alert('Kunde inte koppla GitHub-repo')
    }
  }
  
  // Deploy to Vercel
  const handleDeploy = async () => {
    if (!website?.vercel_access_token) {
      alert('Vänligen koppla ditt Vercel-konto först')
      return
    }
    
    if (!website?.deployment_type) {
      alert('Vänligen ladda upp din hemsida eller koppla GitHub-repo först')
      return
    }
    
    setDeploying(true)
    
    try {
      const response = await fetch('/api/vercel/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          websiteId,
          deploymentType: website.deployment_type,
        }),
      })
      
      if (!response.ok) {
        throw new Error('Deployment failed')
      }
      
      const data = await response.json()
      alert('Deployment startad! Din hemsida kommer snart att vara live.')
    } catch (error) {
      console.error('Deploy error:', error)
      alert('Deployment misslyckades')
      setDeploying(false)
    }
  }
  
  // Copy shop integration code
  const copyIntegrationCode = () => {
    const code = `<!-- Fenro Shop Integration -->
<script src="${window.location.origin}/shop.js" data-shop-id="${website?.fenro_shop_id}"></script>
<div id="fenro-products"></div>
<div id="fenro-cart"></div>`
    
    navigator.clipboard.writeText(code)
    alert('Kod kopierad till urklipp!')
  }

  const handleSaveSettings = () => {
    setIsCustomizeOpen(false)
    alert("Webbplatsinställningar sparade!")
  }
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Hemsida</h1>
        <div className="flex gap-2">
          {website?.vercel_deployment_url && (
            <Button variant="outline" asChild>
              <a href={website.vercel_deployment_url} target="_blank" rel="noopener noreferrer">
                <Eye className="mr-2 h-4 w-4" />
                Förhandsgranska
              </a>
            </Button>
          )}
          <Dialog open={isCustomizeOpen} onOpenChange={setIsCustomizeOpen}>
            <DialogTrigger asChild>
              <Button>
                <Settings2 className="mr-2 h-4 w-4" />
                Anpassa
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Anpassa din webbplats</DialogTitle>
                <DialogDescription>
                  Ändra utseende och inställningar för din hemsida
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="site-title">Webbplatstitel</Label>
                  <Input
                    id="site-title"
                    value={websiteSettings.title}
                    onChange={(e) =>
                      setWebsiteSettings({
                        ...websiteSettings,
                        title: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="site-description">Beskrivning</Label>
                  <Textarea
                    id="site-description"
                    value={websiteSettings.description}
                    onChange={(e) =>
                      setWebsiteSettings({
                        ...websiteSettings,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="primary-color">Primär färg</Label>
                    <div className="flex gap-2">
                      <Input
                        id="primary-color"
                        type="color"
                        value={websiteSettings.primaryColor}
                        onChange={(e) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            primaryColor: e.target.value,
                          })
                        }
                        className="h-10 w-20"
                      />
                      <Input
                        value={websiteSettings.primaryColor}
                        onChange={(e) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            primaryColor: e.target.value,
                          })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="secondary-color">Sekundär färg</Label>
                    <div className="flex gap-2">
                      <Input
                        id="secondary-color"
                        type="color"
                        value={websiteSettings.secondaryColor}
                        onChange={(e) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            secondaryColor: e.target.value,
                          })
                        }
                        className="h-10 w-20"
                      />
                      <Input
                        value={websiteSettings.secondaryColor}
                        onChange={(e) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            secondaryColor: e.target.value,
                          })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="font">Typsnitt</Label>
                  <Select
                    value={websiteSettings.font}
                    onValueChange={(value) =>
                      setWebsiteSettings({ ...websiteSettings, font: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Inter">Inter</SelectItem>
                      <SelectItem value="Roboto">Roboto</SelectItem>
                      <SelectItem value="Open Sans">Open Sans</SelectItem>
                      <SelectItem value="Lato">Lato</SelectItem>
                      <SelectItem value="Montserrat">Montserrat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCustomizeOpen(false)}>
                  Avbryt
                </Button>
                <Button onClick={handleSaveSettings}>Spara ändringar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Hosting & Deployment */}
      <Card>
        <CardHeader>
          <CardTitle>Hosting & Deployment</CardTitle>
          <CardDescription>
            Ladda upp din hemsida och deploya den till Vercel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Vercel Connection Status */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className={`h-3 w-3 rounded-full ${website?.vercel_access_token ? 'bg-green-500' : 'bg-gray-300'}`} />
              <div>
                <p className="font-medium">Vercel-konto</p>
                <p className="text-sm text-muted-foreground">
                  {website?.vercel_access_token ? 'Kopplat' : 'Inte kopplat'}
                </p>
              </div>
            </div>
            {!website?.vercel_access_token && (
              <Button onClick={handleConnectVercel} variant="outline">
                <Link2 className="mr-2 h-4 w-4" />
                Koppla Vercel
              </Button>
            )}
          </div>
          
          {/* Upload Options */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    <Upload className="mr-2 h-4 w-4" />
                    Ladda upp ZIP
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Ladda upp din hemsida</DialogTitle>
                    <DialogDescription>
                      Välj en ZIP-fil som innehåller din hemsida
                    </DialogDescription>
                  </DialogHeader>
                  <FileUpload
                    onFileSelect={handleFileSelect}
                    onUpload={handleUpload}
                    accept=".zip"
                    maxSize={100 * 1024 * 1024}
                  />
                </DialogContent>
              </Dialog>
              
              <GitHubRepoSelector onRepoSelect={handleGitHubConnect} />
            </div>
            
            {website?.deployment_type && (
              <div className="text-sm text-muted-foreground">
                {website.deployment_type === 'zip' && '📦 ZIP-fil uppladdad'}
                {website.deployment_type === 'github' && `🔗 GitHub: ${website.github_repo_url}`}
              </div>
            )}
          </div>
          
          {/* Deployment Status */}
          {website?.deployment_status && (
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                {website.deployment_status === 'live' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                {website.deployment_status === 'deploying' && <Loader2 className="h-5 w-5 animate-spin text-blue-500" />}
                {website.deployment_status === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                <span className="font-medium">
                  Status: {website.deployment_status === 'live' ? 'Live' : 
                          website.deployment_status === 'deploying' ? 'Deployar...' :
                          website.deployment_status === 'error' ? 'Fel' : 'Väntar'}
                </span>
              </div>
              {website.vercel_deployment_url && (
                <a 
                  href={website.vercel_deployment_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  {website.vercel_deployment_url}
                </a>
              )}
            </div>
          )}
          
          {/* Deploy Button */}
          <Button 
            onClick={handleDeploy} 
            disabled={deploying || !website?.vercel_access_token || !website?.deployment_type}
            className="w-full"
            size="lg"
          >
            {deploying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deployar...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Deploya till Vercel
              </>
            )}
          </Button>
        </CardContent>
      </Card>
      
      {/* Shop Integration Code */}
      {website?.fenro_shop_id && (
        <Card>
          <CardHeader>
            <CardTitle>Shop Integration</CardTitle>
            <CardDescription>
              Lägg till denna kod på din hemsida för att visa produkter
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-4 rounded-lg font-mono text-sm overflow-x-auto">
              <pre>{`<!-- Fenro Shop Integration -->
<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/shop.js" 
        data-shop-id="${website.fenro_shop_id}">
</script>
<div id="fenro-products"></div>
<div id="fenro-cart"></div>`}</pre>
            </div>
            <Button onClick={copyIntegrationCode} variant="outline" className="mt-4">
              <Copy className="mr-2 h-4 w-4" />
              Kopiera kod
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Besökare</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              +20% från förra månaden
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sidvisningar</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5,678</div>
            <p className="text-xs text-muted-foreground">
              +15% från förra månaden
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Konvertering</CardTitle>
            <Palette className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.2%</div>
            <p className="text-xs text-muted-foreground">
              +0.5% från förra månaden
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Current Template */}
      <Card>
        <CardHeader>
          <CardTitle>Aktiv mall</CardTitle>
          <CardDescription>Din nuvarande hemsidesmall</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-48">
              <img
                alt="Template thumbnail"
                className="rounded-lg border"
                src={templates.find((t) => t.id === selectedTemplate)?.image}
                style={{
                  aspectRatio: "4/3",
                  objectFit: "cover",
                }}
              />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">
                  {templates.find((t) => t.id === selectedTemplate)?.name}
                </h3>
                <Badge variant="outline">Aktiv</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {templates.find((t) => t.id === selectedTemplate)?.description}
              </p>
              <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                <Button variant="outline" size="sm">
                  <Settings2 className="mr-2 h-4 w-4" />
                  Anpassa
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href="https://dinfantastiskabutik.se" target="_blank" rel="noopener noreferrer">
                    <Eye className="mr-2 h-4 w-4" />
                    Förhandsgranska
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Domain Info */}
      <Card>
        <CardHeader>
          <CardTitle>Domän</CardTitle>
          <CardDescription>Din hemsidas adress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold">dinfantastiskabutik.se</p>
              <p className="text-sm text-muted-foreground">
                Ansluten den 18 september 2025
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/dashboard/installningar/doman">Hantera domän</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Available Templates */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Tillgängliga mallar</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card
              key={template.id}
              className={
                selectedTemplate === template.id ? "border-primary" : ""
              }
            >
              <CardHeader className="p-0">
                <div className="relative">
                  <img
                    alt={template.name}
                    className="rounded-t-lg"
                    src={template.image}
                    style={{
                      aspectRatio: "4/3",
                      objectFit: "cover",
                      width: "100%",
                    }}
                  />
                  {selectedTemplate === template.id && (
                    <Badge className="absolute top-2 right-2">Aktiv</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{template.name}</h3>
                    <Badge variant="outline">{template.category}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {template.description}
                  </p>
                  {selectedTemplate !== template.id && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      Välj mall
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Page Editor */}
      <Card>
        <CardHeader>
          <CardTitle>Sidor</CardTitle>
          <CardDescription>
            Hantera dina hemsidans sidor och innehåll
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: "Startsida", path: "/", status: "Publicerad" },
              { name: "Produkter", path: "/produkter", status: "Publicerad" },
              { name: "Om oss", path: "/om-oss", status: "Utkast" },
              { name: "Kontakt", path: "/kontakt", status: "Publicerad" },
            ].map((page) => (
              <div
                key={page.path}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <Type className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{page.name}</p>
                    <p className="text-sm text-muted-foreground">{page.path}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      page.status === "Publicerad" ? "default" : "outline"
                    }
                  >
                    {page.status}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    Redigera
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
