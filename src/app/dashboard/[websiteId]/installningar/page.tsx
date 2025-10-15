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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function GeneralSettingsPage() {
  const [settings, setSettings] = useState({
    storeName: "Fenro Butik",
    storeEmail: "kontakt@fenrobutik.se",
    storePhone: "+46 70 123 45 67",
    storeAddress: "Storgatan 1, 111 22 Stockholm",
    storeDescription:
      "Vi är en modern e-handelsplattform som erbjuder högkvalitativa produkter till bra priser.",
    currency: "SEK",
    timezone: "Europe/Stockholm",
    language: "sv",
  })

  const handleSave = () => {
    alert("Inställningar sparade!")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Butiksinformation</CardTitle>
          <CardDescription>
            Grundläggande information om din butik som visas för kunderna
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="store-name">Butiksnamn</Label>
            <Input
              id="store-name"
              value={settings.storeName}
              onChange={(e) =>
                setSettings({ ...settings, storeName: e.target.value })
              }
              placeholder="Min Fantastiska Butik"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="store-description">Beskrivning</Label>
            <Textarea
              id="store-description"
              value={settings.storeDescription}
              onChange={(e) =>
                setSettings({ ...settings, storeDescription: e.target.value })
              }
              placeholder="En kort beskrivning av din butik..."
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              Används i SEO och sociala medier
            </p>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button onClick={handleSave}>Spara ändringar</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kontaktinformation</CardTitle>
          <CardDescription>
            Hur kunder kan kontakta dig
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="store-email">E-postadress</Label>
            <Input
              id="store-email"
              type="email"
              value={settings.storeEmail}
              onChange={(e) =>
                setSettings({ ...settings, storeEmail: e.target.value })
              }
              placeholder="kontakt@example.com"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="store-phone">Telefonnummer</Label>
            <Input
              id="store-phone"
              type="tel"
              value={settings.storePhone}
              onChange={(e) =>
                setSettings({ ...settings, storePhone: e.target.value })
              }
              placeholder="+46 70 123 45 67"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="store-address">Adress</Label>
            <Input
              id="store-address"
              value={settings.storeAddress}
              onChange={(e) =>
                setSettings({ ...settings, storeAddress: e.target.value })
              }
              placeholder="Storgatan 1, 111 22 Stockholm"
            />
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button onClick={handleSave}>Spara ändringar</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Regional inställningar</CardTitle>
          <CardDescription>
            Valuta, tidszon och språkinställningar
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="currency">Valuta</Label>
            <Select
              value={settings.currency}
              onValueChange={(value) =>
                setSettings({ ...settings, currency: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SEK">SEK - Svensk krona</SelectItem>
                <SelectItem value="EUR">EUR - Euro</SelectItem>
                <SelectItem value="USD">USD - US Dollar</SelectItem>
                <SelectItem value="GBP">GBP - Brittiskt pund</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="timezone">Tidszon</Label>
            <Select
              value={settings.timezone}
              onValueChange={(value) =>
                setSettings({ ...settings, timezone: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Europe/Stockholm">
                  Europe/Stockholm (CET)
                </SelectItem>
                <SelectItem value="Europe/London">
                  Europe/London (GMT)
                </SelectItem>
                <SelectItem value="America/New_York">
                  America/New_York (EST)
                </SelectItem>
                <SelectItem value="America/Los_Angeles">
                  America/Los_Angeles (PST)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="language">Språk</Label>
            <Select
              value={settings.language}
              onValueChange={(value) =>
                setSettings({ ...settings, language: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sv">Svenska</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button onClick={handleSave}>Spara ändringar</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Logotyp och bilder</CardTitle>
          <CardDescription>
            Ladda upp en logotyp och andra bilder för din butik
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="logo">Logotyp</Label>
            <Input id="logo" type="file" accept="image/*" />
            <p className="text-xs text-muted-foreground">
              Rekommenderad storlek: 200x200px (PNG eller SVG)
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="favicon">Favicon</Label>
            <Input id="favicon" type="file" accept="image/*" />
            <p className="text-xs text-muted-foreground">
              Rekommenderad storlek: 32x32px (PNG eller ICO)
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cover">Omslagsbild</Label>
            <Input id="cover" type="file" accept="image/*" />
            <p className="text-xs text-muted-foreground">
              Rekommenderad storlek: 1200x630px (PNG eller JPEG)
            </p>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button>Ladda upp bilder</Button>
        </CardFooter>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Farlig zon</CardTitle>
          <CardDescription>
            Permanenta åtgärder som inte kan ångras
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <h4 className="font-semibold mb-2">Radera butik</h4>
            <p className="text-sm text-muted-foreground mb-4">
              När du raderar din butik raderas all data permanent. Detta kan inte
              ångras.
            </p>
            <Button variant="destructive">Radera butik</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
