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
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { CheckCircle2, Mail, Package, TruckIcon, MessageSquare } from "lucide-react"

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState({
    mailchimp: { connected: false },
    googleAnalytics: { connected: true, trackingId: "G-XXXXXXXXXX" },
    postnord: { connected: true },
    zendesk: { connected: false },
    facebook: { connected: false },
    shopify: { connected: false },
  })

  const [gaTrackingId, setGaTrackingId] = useState("G-XXXXXXXXXX")
  const [isGaDialogOpen, setIsGaDialogOpen] = useState(false)

  const handleConnectIntegration = (integration: string) => {
    setIntegrations({
      ...integrations,
      [integration]: { ...integrations[integration as keyof typeof integrations], connected: true },
    })
  }

  const handleDisconnectIntegration = (integration: string) => {
    setIntegrations({
      ...integrations,
      [integration]: { ...integrations[integration as keyof typeof integrations], connected: false },
    })
  }

  const handleSaveGA = () => {
    setIntegrations({
      ...integrations,
      googleAnalytics: { connected: true, trackingId: gaTrackingId },
    })
    setIsGaDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Marknadsföring & Analys</CardTitle>
          <CardDescription>
            Verktyg för att förstå och nå dina kunder
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Google Analytics */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-950">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.040-.207.346.23.44.696.21 1.04z"
                    fill="currentColor"
                    className="text-yellow-600 dark:text-yellow-400"
                  />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Google Analytics</p>
                  {integrations.googleAnalytics.connected && (
                    <Badge variant="outline" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Ansluten
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Spåra besökare och konverteringar
                </p>
              </div>
            </div>
            <Dialog open={isGaDialogOpen} onOpenChange={setIsGaDialogOpen}>
              <DialogTrigger asChild>
                {integrations.googleAnalytics.connected ? (
                  <Button variant="outline" size="sm">
                    Hantera
                  </Button>
                ) : (
                  <Button size="sm">Anslut</Button>
                )}
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Google Analytics</DialogTitle>
                  <DialogDescription>
                    Lägg till ditt Google Analytics spårnings-ID
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="ga-id">Tracking ID</Label>
                    <Input
                      id="ga-id"
                      value={gaTrackingId}
                      onChange={(e) => setGaTrackingId(e.target.value)}
                      placeholder="G-XXXXXXXXXX"
                    />
                    <p className="text-xs text-muted-foreground">
                      Hittas i Google Analytics under Admin → Data Streams
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  {integrations.googleAnalytics.connected && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        handleDisconnectIntegration("googleAnalytics")
                        setIsGaDialogOpen(false)
                      }}
                    >
                      Koppla från
                    </Button>
                  )}
                  <Button onClick={handleSaveGA}>Spara</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Mailchimp */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-950">
                <Mail className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Mailchimp</p>
                  {!integrations.mailchimp.connected && (
                    <Badge variant="secondary">Inte ansluten</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  E-postmarknadsföring och automation
                </p>
              </div>
            </div>
            {integrations.mailchimp.connected ? (
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Hantera
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDisconnectIntegration("mailchimp")}
                >
                  Koppla från
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => handleConnectIntegration("mailchimp")}
              >
                Anslut
              </Button>
            )}
          </div>

          {/* Facebook Pixel */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                    className="text-blue-600 dark:text-blue-400"
                  />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Facebook Pixel</p>
                  {!integrations.facebook.connected && (
                    <Badge variant="secondary">Inte ansluten</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Spåra konverteringar från Facebook-annonser
                </p>
              </div>
            </div>
            {integrations.facebook.connected ? (
              <Button variant="outline" size="sm">
                Hantera
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => handleConnectIntegration("facebook")}
              >
                Anslut
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Frakt & Logistik</CardTitle>
          <CardDescription>
            Integrationer för att hantera leveranser
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* PostNord */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                <TruckIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">PostNord</p>
                  {integrations.postnord.connected && (
                    <Badge variant="outline" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Ansluten
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Automatisk fraktkostnad och spårning
                </p>
              </div>
            </div>
            {integrations.postnord.connected ? (
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Hantera
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDisconnectIntegration("postnord")}
                >
                  Koppla från
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => handleConnectIntegration("postnord")}
              >
                Anslut
              </Button>
            )}
          </div>

          {/* DHL */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950">
                <Package className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">DHL</p>
                  <Badge variant="secondary">Inte ansluten</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Expressleveranser och internationell frakt
                </p>
              </div>
            </div>
            <Button size="sm">Anslut</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kundsupport</CardTitle>
          <CardDescription>
            Verktyg för att hantera kundkommunikation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Zendesk */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
                <MessageSquare className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Zendesk</p>
                  {!integrations.zendesk.connected && (
                    <Badge variant="secondary">Inte ansluten</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Professionell kundsupport och helpdesk
                </p>
              </div>
            </div>
            {integrations.zendesk.connected ? (
              <Button variant="outline" size="sm">
                Hantera
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => handleConnectIntegration("zendesk")}
              >
                Anslut
              </Button>
            )}
          </div>

          {/* Intercom */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Intercom</p>
                  <Badge variant="secondary">Inte ansluten</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Live chat och kundmeddelanden
                </p>
              </div>
            </div>
            <Button size="sm">Anslut</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API & Webhooks</CardTitle>
          <CardDescription>
            Avancerade integrationer för utvecklare
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4">
            <div className="mb-4">
              <h4 className="font-semibold mb-1">API-nyckel</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Använd denna nyckel för att integrera med Fenro API
              </p>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value="sk_live_XXXXXXXXXXXXXXXXXXXXXXXX"
                  className="font-mono"
                />
                <Button variant="outline">Kopiera</Button>
              </div>
            </div>
            <Button variant="outline" size="sm">
              Generera ny nyckel
            </Button>
          </div>

          <div className="rounded-lg border p-4">
            <div className="mb-4">
              <h4 className="font-semibold mb-1">Webhooks</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Få notifikationer när händelser inträffar i din butik
              </p>
            </div>
            <Button variant="outline" size="sm">
              Hantera webhooks
            </Button>
      </div>
        </CardContent>
      </Card>
    </div>
  )
}
