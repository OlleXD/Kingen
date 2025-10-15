"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Mail, MoreHorizontal, Plus, TrendingUp } from "lucide-react"

type Campaign = {
  id: string
  name: string
  type: "E-post" | "Rabatt" | "Nyhetsbrev"
  status: "Aktiv" | "Pausad" | "Avslutad"
  sent: number
  opened: number
  clicks: number
  createdAt: string
  subject?: string
  discount?: string
}

export default function MarknadsforingPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: "1",
      name: "Sommarrea 2025",
      type: "E-post",
      status: "Aktiv",
      sent: 1250,
      opened: 487,
      clicks: 142,
      createdAt: "2025-06-01",
      subject: "🌞 50% rabatt på allt!",
    },
    {
      id: "2",
      name: "Nyhetsbrev Juni",
      type: "Nyhetsbrev",
      status: "Aktiv",
      sent: 2100,
      opened: 892,
      clicks: 234,
      createdAt: "2025-06-15",
      subject: "Nya produkter och tips",
    },
    {
      id: "3",
      name: "Black Friday Kampanj",
      type: "Rabatt",
      status: "Pausad",
      sent: 3450,
      opened: 1876,
      clicks: 654,
      createdAt: "2024-11-20",
      discount: "30%",
    },
  ])

  const [seoSettings, setSeoSettings] = useState({
    title: "Fenro - Din webbutik",
    description: "Köp de bästa produkterna online hos Fenro",
    keywords: "e-handel, webbutik, shopping",
  })

  const [isAddCampaignOpen, setIsAddCampaignOpen] = useState(false)
  const [campaignForm, setCampaignForm] = useState({
    name: "",
    type: "E-post" as "E-post" | "Rabatt" | "Nyhetsbrev",
    subject: "",
    content: "",
  })

  const handleAddCampaign = () => {
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: campaignForm.name,
      type: campaignForm.type,
      status: "Aktiv",
      sent: 0,
      opened: 0,
      clicks: 0,
      createdAt: new Date().toISOString().split("T")[0],
      subject: campaignForm.subject,
    }
    setCampaigns([...campaigns, newCampaign])
    setIsAddCampaignOpen(false)
    setCampaignForm({
      name: "",
      type: "E-post",
      subject: "",
      content: "",
    })
  }

  const handleDeleteCampaign = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id))
  }

  const handleSaveSEO = () => {
    alert("SEO-inställningar sparade!")
  }

  const getStatusVariant = (status: Campaign["status"]) => {
    switch (status) {
      case "Aktiv":
        return "default"
      case "Pausad":
        return "secondary"
      case "Avslutad":
        return "outline"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Marknadsföring</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Aktiva kampanjer
            </CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.filter((c) => c.status === "Aktiv").length}
            </div>
            <p className="text-xs text-muted-foreground">
              {campaigns.length} totalt
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              E-post skickade
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.reduce((acc, c) => acc + c.sent, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Totalt alla kampanjer
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Öppningsfrekvens
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.reduce((acc, c) => acc + c.sent, 0) > 0
                ? Math.round(
                    (campaigns.reduce((acc, c) => acc + c.opened, 0) /
                      campaigns.reduce((acc, c) => acc + c.sent, 0)) *
                      100
                  )
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">
              Genomsnittligt öppningsrate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Email Campaigns */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>E-postkampanjer</CardTitle>
              <CardDescription>
                Hantera dina marknadsföringskampanjer
              </CardDescription>
            </div>
            <Dialog
              open={isAddCampaignOpen}
              onOpenChange={setIsAddCampaignOpen}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Skapa kampanj
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Skapa ny kampanj</DialogTitle>
                  <DialogDescription>
                    Fyll i kampanjinformationen
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="campaign-name">Kampanjnamn</Label>
                    <Input
                      id="campaign-name"
                      value={campaignForm.name}
                      onChange={(e) =>
                        setCampaignForm({
                          ...campaignForm,
                          name: e.target.value,
                        })
                      }
                      placeholder="Sommarrea 2025"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="subject">Ämnesrad</Label>
                    <Input
                      id="subject"
                      value={campaignForm.subject}
                      onChange={(e) =>
                        setCampaignForm({
                          ...campaignForm,
                          subject: e.target.value,
                        })
                      }
                      placeholder="🌞 50% rabatt på allt!"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="content">Meddelande</Label>
                    <Textarea
                      id="content"
                      value={campaignForm.content}
                      onChange={(e) =>
                        setCampaignForm({
                          ...campaignForm,
                          content: e.target.value,
                        })
                      }
                      placeholder="Hej! Vi har fantastiska erbjudanden..."
                      rows={5}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddCampaignOpen(false)}
                  >
                    Avbryt
                  </Button>
                  <Button onClick={handleAddCampaign}>Skapa kampanj</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kampanj</TableHead>
                <TableHead>Typ</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Skickade</TableHead>
                <TableHead>Öppnade</TableHead>
                <TableHead>Klick</TableHead>
                <TableHead className="text-right">Åtgärder</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell className="font-medium">
                    <div>
                      <p>{campaign.name}</p>
                      {campaign.subject && (
                        <p className="text-xs text-muted-foreground">
                          {campaign.subject}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{campaign.type}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(campaign.status)}>
                      {campaign.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{campaign.sent.toLocaleString()}</TableCell>
                  <TableCell>
                    {campaign.opened.toLocaleString()}
                    <span className="text-xs text-muted-foreground ml-1">
                      (
                      {campaign.sent > 0
                        ? Math.round((campaign.opened / campaign.sent) * 100)
                        : 0}
                      %)
                    </span>
                  </TableCell>
                  <TableCell>
                    {campaign.clicks.toLocaleString()}
                    <span className="text-xs text-muted-foreground ml-1">
                      (
                      {campaign.opened > 0
                        ? Math.round((campaign.clicks / campaign.opened) * 100)
                        : 0}
                      %)
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Öppna meny</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Visa rapport</DropdownMenuItem>
                        <DropdownMenuItem>Duplicera</DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteCampaign(campaign.id)}
                          className="text-red-600"
                        >
                          Ta bort
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* SEO Settings */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>SEO (Sökmotoroptimering)</CardTitle>
            <CardDescription>
              Förbättra din synlighet på sökmotorer som Google
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="seo-title">SEO Titel</Label>
              <Input
                id="seo-title"
                value={seoSettings.title}
                onChange={(e) =>
                  setSeoSettings({ ...seoSettings, title: e.target.value })
                }
                placeholder="Min Fantastiska Butik"
              />
              <p className="text-xs text-muted-foreground">
                {seoSettings.title.length}/60 tecken
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-description">SEO Beskrivning</Label>
              <Textarea
                id="seo-description"
                value={seoSettings.description}
                onChange={(e) =>
                  setSeoSettings({
                    ...seoSettings,
                    description: e.target.value,
                  })
                }
                placeholder="Köp de bästa produkterna här."
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                {seoSettings.description.length}/160 tecken
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-keywords">Nyckelord</Label>
              <Input
                id="seo-keywords"
                value={seoSettings.keywords}
                onChange={(e) =>
                  setSeoSettings({ ...seoSettings, keywords: e.target.value })
                }
                placeholder="e-handel, webbutik, shopping"
              />
              <p className="text-xs text-muted-foreground">
                Separera med kommatecken
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSaveSEO}>Spara ändringar</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rabattkoder</CardTitle>
            <CardDescription>
              Skapa rabattkoder för dina kunder
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="discount-code">Rabattkod</Label>
              <Input
                id="discount-code"
                placeholder="SOMMAR2025"
                className="uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount-value">Rabatt (%)</Label>
              <Input
                id="discount-value"
                type="number"
                placeholder="20"
                min="0"
                max="100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount-expires">Utgångsdatum</Label>
              <Input id="discount-expires" type="date" />
            </div>
          </CardContent>
          <CardFooter>
            <Button>Skapa rabattkod</Button>
          </CardFooter>
        </Card>
      </div>

      {/* Social Media */}
      <Card>
        <CardHeader>
          <CardTitle>Sociala medier</CardTitle>
          <CardDescription>
            Anslut dina sociala mediekonton
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <svg
                    className="h-5 w-5 text-blue-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium">Facebook</p>
                  <p className="text-xs text-muted-foreground">Inte ansluten</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Anslut
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-100">
                  <svg
                    className="h-5 w-5 text-pink-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium">Instagram</p>
                  <p className="text-xs text-muted-foreground">Inte ansluten</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Anslut
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100">
                  <svg
                    className="h-5 w-5 text-sky-500"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium">Twitter/X</p>
                  <p className="text-xs text-muted-foreground">Inte ansluten</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Anslut
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
