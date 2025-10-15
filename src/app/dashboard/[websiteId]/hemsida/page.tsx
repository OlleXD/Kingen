"use client"

import { useState } from "react"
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
import { Eye, Globe, Palette, Settings2, Type } from "lucide-react"
import Link from "next/link"

export default function HemsidaPage() {
  const [selectedTemplate, setSelectedTemplate] = useState("modern")
  const [websiteSettings, setWebsiteSettings] = useState({
    title: "Fenro Butik",
    description: "Välkommen till vår webbutik",
    primaryColor: "#000000",
    secondaryColor: "#ffffff",
    font: "Inter",
  })
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)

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

  const handleSaveSettings = () => {
    setIsCustomizeOpen(false)
    alert("Webbplatsinställningar sparade!")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Hemsida</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="https://dinfantastiskabutik.se" target="_blank" rel="noopener noreferrer">
              <Eye className="mr-2 h-4 w-4" />
              Förhandsgranska
            </a>
          </Button>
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
