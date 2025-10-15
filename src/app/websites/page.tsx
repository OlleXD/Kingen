"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
import { useWebsite } from "@/contexts/WebsiteContext"
import { useAuth } from "@/contexts/AuthContext"
import { Globe, Plus, Settings, Trash2, User, Crown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"

export default function WebsitesPage() {
  const { websites, loading, createWebsite, deleteWebsite, setCurrentWebsite } =
    useWebsite()
  const { user } = useAuth()
  const router = useRouter()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [creating, setCreating] = useState(false)

  const handleCreateWebsite = async () => {
    if (!name.trim()) return

    setCreating(true)
    const website = await createWebsite(name, description)
    setCreating(false)

    if (website) {
      setName("")
      setDescription("")
      setIsCreateOpen(false)
      setCurrentWebsite(website)
      router.push(`/dashboard/${website.id}`)
    }
  }

  const handleSelectWebsite = (website: any) => {
    setCurrentWebsite(website)
    router.push(`/dashboard/${website.id}`)
  }

  const handleDeleteWebsite = async (id: string, website: any) => {
    // Only allow owner to delete
    if (website.owner_id !== user?.id) {
      alert('Endast ägaren kan radera webbplatsen')
      return
    }
    
    if (confirm("Är du säker på att du vill radera denna webbplats?")) {
      await deleteWebsite(id)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Laddar webbplatser...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Mina Webbplatser</h1>
            <p className="text-muted-foreground">
              Välj en webbplats att arbeta med eller skapa en ny
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Skapa Webbplats
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Skapa Ny Webbplats</DialogTitle>
                <DialogDescription>
                  Fyll i informationen för din nya webbplats
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Namn</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Min Butik"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Beskrivning (valfritt)</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="En kort beskrivning av din webbplats..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Avbryt
                </Button>
                <Button onClick={handleCreateWebsite} disabled={creating}>
                  {creating ? "Skapar..." : "Skapa Webbplats"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {websites.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Globe className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                Inga webbplatser än
              </h3>
              <p className="text-muted-foreground text-center mb-4">
                Kom igång genom att skapa din första webbplats
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Skapa Din Första Webbplats
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {websites.map((website) => (
              <Card
                key={website.id}
                className="cursor-pointer transition-all hover:border-primary"
                onClick={() => handleSelectWebsite(website)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Globe className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{website.name}</CardTitle>
                        {website.domain && (
                          <p className="text-sm text-muted-foreground">
                            {website.domain}
                          </p>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        asChild
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSelectWebsite(website)
                          }}
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Öppna Dashboard
                        </DropdownMenuItem>
                        {website.owner_id === user?.id && (
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteWebsite(website.id, website)
                            }}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Radera
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {website.description ? (
                    <p className="text-sm text-muted-foreground">
                      {website.description}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Ingen beskrivning
                    </p>
                  )}
                  <div className="mt-4 space-y-2">
                    {/* Show owner badge */}
                    {website.owner_id === user?.id ? (
                      <Badge variant="default" className="gap-1">
                        <Crown className="h-3 w-3" />
                        Du är ägare
                      </Badge>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span>
                          Ägare: {website.owner_name || website.owner_email || 'Okänd'}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        Skapad {new Date(website.created_at).toLocaleDateString("sv-SE")}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
