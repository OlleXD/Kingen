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
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle2, CreditCard, Wallet } from "lucide-react"

export default function PaymentsPage() {
  const [paymentMethods, setPaymentMethods] = useState({
    stripe: { enabled: true, connected: true },
    swish: { enabled: true, connected: true },
    klarna: { enabled: false, connected: false },
    paypal: { enabled: false, connected: false },
  })

  const [bankDetails, setBankDetails] = useState({
    accountHolder: "Fenro AB",
    iban: "SE45 5000 0000 0583 9825 7466",
    bic: "ESSESESS",
    bankName: "SEB",
  })

  const togglePaymentMethod = (method: keyof typeof paymentMethods) => {
    setPaymentMethods({
      ...paymentMethods,
      [method]: {
        ...paymentMethods[method],
        enabled: !paymentMethods[method].enabled,
      },
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Betalningsmetoder</CardTitle>
          <CardDescription>
            Konfigurera hur dina kunder kan betala
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stripe */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Stripe</p>
                  {paymentMethods.stripe.connected && (
                    <Badge variant="outline" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Ansluten
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Kort, Apple Pay, Google Pay
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Switch
                checked={paymentMethods.stripe.enabled}
                onCheckedChange={() => togglePaymentMethod("stripe")}
              />
              {paymentMethods.stripe.connected ? (
                <Button variant="outline" size="sm">
                  Hantera
                </Button>
              ) : (
                <Button size="sm">Anslut</Button>
              )}
            </div>
          </div>

          {/* Swish */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950">
                <Wallet className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Swish</p>
                  {paymentMethods.swish.connected && (
                    <Badge variant="outline" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Ansluten
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Mobilbetalningar med BankID
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Switch
                checked={paymentMethods.swish.enabled}
                onCheckedChange={() => togglePaymentMethod("swish")}
              />
              {paymentMethods.swish.connected ? (
                <Button variant="outline" size="sm">
                  Hantera
                </Button>
              ) : (
                <Button size="sm">Anslut</Button>
              )}
            </div>
          </div>

          {/* Klarna */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-pink-100 dark:bg-pink-950">
                <CreditCard className="h-6 w-6 text-pink-600 dark:text-pink-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">Klarna</p>
                  {!paymentMethods.klarna.connected && (
                    <Badge variant="secondary">Inte ansluten</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Köp nu, betala senare
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Switch
                checked={paymentMethods.klarna.enabled}
                onCheckedChange={() => togglePaymentMethod("klarna")}
                disabled={!paymentMethods.klarna.connected}
              />
              {paymentMethods.klarna.connected ? (
                <Button variant="outline" size="sm">
                  Hantera
                </Button>
              ) : (
                <Button size="sm">Anslut</Button>
              )}
            </div>
          </div>

          {/* PayPal */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                <Wallet className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">PayPal</p>
                  {!paymentMethods.paypal.connected && (
                    <Badge variant="secondary">Inte ansluten</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Onlinebetalningar globalt
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Switch
                checked={paymentMethods.paypal.enabled}
                onCheckedChange={() => togglePaymentMethod("paypal")}
                disabled={!paymentMethods.paypal.connected}
              />
              {paymentMethods.paypal.connected ? (
                <Button variant="outline" size="sm">
                  Hantera
                </Button>
              ) : (
                <Button size="sm">Anslut</Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bankuppgifter</CardTitle>
          <CardDescription>
            För fakturabetalningar och utbetalningar
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="account-holder">Kontoinnehavare</Label>
            <Input
              id="account-holder"
              value={bankDetails.accountHolder}
              onChange={(e) =>
                setBankDetails({
                  ...bankDetails,
                  accountHolder: e.target.value,
                })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="iban">IBAN</Label>
            <Input
              id="iban"
              value={bankDetails.iban}
              onChange={(e) =>
                setBankDetails({ ...bankDetails, iban: e.target.value })
              }
              placeholder="SE45 5000 0000 0583 9825 7466"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="bic">BIC/SWIFT</Label>
              <Input
                id="bic"
                value={bankDetails.bic}
                onChange={(e) =>
                  setBankDetails({ ...bankDetails, bic: e.target.value })
                }
                placeholder="ESSESESS"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bank-name">Banknamn</Label>
              <Input
                id="bank-name"
                value={bankDetails.bankName}
                onChange={(e) =>
                  setBankDetails({ ...bankDetails, bankName: e.target.value })
                }
                placeholder="SEB"
              />
            </div>
          </div>
        </CardContent>
        <CardContent className="border-t pt-4">
          <Button>Spara bankuppgifter</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Avgifter och provisioner</CardTitle>
          <CardDescription>
            Översikt över dina betalningsavgifter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Stripe</p>
                <p className="text-sm text-muted-foreground">Kortbetalningar</p>
              </div>
              <p className="font-semibold">1.4% + 1.80 kr</p>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Swish</p>
                <p className="text-sm text-muted-foreground">Mobilbetalningar</p>
              </div>
              <p className="font-semibold">1 kr per transaktion</p>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Klarna</p>
                <p className="text-sm text-muted-foreground">
                  Köp nu, betala senare
                </p>
              </div>
              <p className="font-semibold">2.49% + 2 kr</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Alla avgifter inkluderar moms. Fenro tar ingen extra provision på
            transaktioner.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Utbetalningar</CardTitle>
          <CardDescription>
            Hur och när du får dina pengar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-medium">Automatiska utbetalningar</p>
                <p className="text-sm text-muted-foreground">
                  Pengar överförs automatiskt varje vecka
                </p>
              </div>
              <Badge variant="outline">Aktivt</Badge>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Utbetalningsfrekvens:</span>
                <span className="font-medium">Veckovis (Fredagar)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Nästa utbetalning:</span>
                <span className="font-medium">Fredag 11 oktober 2025</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Belopp:</span>
                <span className="font-medium">12,450 kr</span>
              </div>
            </div>
      </div>
        </CardContent>
      </Card>
    </div>
  )
}
