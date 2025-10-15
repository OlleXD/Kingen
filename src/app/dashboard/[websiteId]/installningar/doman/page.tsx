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
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { CheckCircle2, Globe, ExternalLink, Copy, AlertCircle } from "lucide-react"

export default function DomainPage() {
  const [customDomain, setCustomDomain] = useState("")
  const [isAddDomainOpen, setIsAddDomainOpen] = useState(false)
  
  const [domains, setDomains] = useState([
    {
      id: "1",
      domain: "dinfantastiskabutik.se",
      status: "Aktiv",
      isPrimary: true,
      connectedAt: "2025-09-18",
    },
    {
      id: "2",
      domain: "fenrobutik.fenro.se",
      status: "Aktiv",
      isPrimary: false,
      connectedAt: "2025-01-15",
    },
  ])

  const handleAddDomain = () => {
    if (customDomain) {
      const newDomain = {
        id: Date.now().toString(),
        domain: customDomain,
        status: "Väntar",
        isPrimary: false,
        connectedAt: new Date().toISOString().split("T")[0],
      }
      setDomains([...domains, newDomain])
      setCustomDomain("")
      setIsAddDomainOpen(false)
    }
  }

  const handleSetPrimary = (id: string) => {
    setDomains(
      domains.map((d) => ({
        ...d,
        isPrimary: d.id === id,
      }))
    )
  }

  const handleRemoveDomain = (id: string) => {
    setDomains(domains.filter((d) => d.id !== id))
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert("Kopierad till urklipp!")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Dina domäner</CardTitle>
              <CardDescription>
                Hantera domäner kopplade till din butik
              </CardDescription>
            </div>
            <Dialog open={isAddDomainOpen} onOpenChange={setIsAddDomainOpen}>
              <DialogTrigger asChild>
                <Button>Lägg till domän</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Anslut egen domän</DialogTitle>
                  <DialogDescription>
                    Lägg till din egen domän till din Fenro-butik
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="domain">Domännamn</Label>
                    <Input
                      id="domain"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      placeholder="minbutik.se"
                    />
                    <p className="text-xs text-muted-foreground">
                      Ange din domän utan http:// eller www
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDomainOpen(false)}
                  >
                    Avbryt
                  </Button>
                  <Button onClick={handleAddDomain}>Lägg till domän</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {domains.map((domain) => (
              <div
                key={domain.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{domain.domain}</p>
                      {domain.isPrimary && (
                        <Badge variant="default">Primär</Badge>
                      )}
                      <Badge
                        variant={
                          domain.status === "Aktiv" ? "outline" : "secondary"
                        }
                      >
                        {domain.status === "Aktiv" && (
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                        )}
                        {domain.status === "Väntar" && (
                          <AlertCircle className="mr-1 h-3 w-3" />
                        )}
                        {domain.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Ansluten {domain.connectedAt}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                  >
                    <a
                      href={`https://${domain.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                  {!domain.isPrimary && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetPrimary(domain.id)}
                    >
                      Gör primär
                    </Button>
                  )}
                  {!domain.isPrimary && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveDomain(domain.id)}
                    >
                      Ta bort
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>DNS-inställningar</CardTitle>
          <CardDescription>
            Konfigurera dessa DNS-poster hos din domänleverantör
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-1">
                <p className="text-sm font-medium">A Record</p>
                <div className="flex items-center gap-2">
                  <code className="rounded bg-muted px-2 py-1 text-sm">
                    185.199.108.153
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard("185.199.108.153")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                Pekar på Fenro
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-1">
                <p className="text-sm font-medium">CNAME Record (www)</p>
                <div className="flex items-center gap-2">
                  <code className="rounded bg-muted px-2 py-1 text-sm">
                    fenro.se
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard("fenro.se")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                WWW-omdirigering
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Instruktioner
            </h4>
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
              <li>Logga in hos din domänleverantör (ex. Loopia, One.com)</li>
              <li>
                Gå till DNS-inställningar för din domän
              </li>
              <li>Lägg till ovanstående DNS-poster</li>
              <li>
                Vänta upp till 48 timmar för att ändringarna ska träda i kraft
              </li>
              <li>Verifiera din domän här i Fenro</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SSL/TLS Certifikat</CardTitle>
          <CardDescription>
            HTTPS-kryptering för din domän
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium">SSL-certifikat aktivt</p>
                <p className="text-sm text-muted-foreground">
                  Din butik är säker med HTTPS
                </p>
              </div>
            </div>
            <Badge variant="outline" className="border-green-600 text-green-600">
              Aktiv
            </Badge>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Fenro tillhandahåller automatiskt SSL/TLS-certifikat för alla domäner.
            Detta säkerställer att all kommunikation mellan din butik och dina
            kunder är krypterad.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Köp domän</CardTitle>
          <CardDescription>
            Har du ingen domän än? Köp en direkt genom Fenro
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Input placeholder="sökdindomän.se" className="flex-1" />
            <Button>Sök domän</Button>
      </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Priser från 99 kr/år. Inkluderar automatisk DNS-konfiguration och
            SSL-certifikat.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
