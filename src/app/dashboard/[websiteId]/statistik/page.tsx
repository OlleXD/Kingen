"use client"

import { useState } from "react"
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowDown, ArrowUp, DollarSign, Eye, Package, ShoppingCart, TrendingUp, Users } from "lucide-react"

const salesData = [
  { name: "Jan", sales: 4200, orders: 42, customers: 28 },
  { name: "Feb", sales: 3800, orders: 38, customers: 25 },
  { name: "Mar", sales: 5100, orders: 51, customers: 34 },
  { name: "Apr", sales: 4600, orders: 46, customers: 30 },
  { name: "Maj", sales: 6200, orders: 62, customers: 41 },
  { name: "Jun", sales: 7100, orders: 71, customers: 47 },
  { name: "Jul", sales: 5900, orders: 59, customers: 39 },
  { name: "Aug", sales: 6800, orders: 68, customers: 45 },
  { name: "Sep", sales: 7500, orders: 75, customers: 50 },
  { name: "Okt", sales: 8200, orders: 82, customers: 54 },
  { name: "Nov", sales: 9100, orders: 91, customers: 60 },
  { name: "Dec", sales: 11500, orders: 115, customers: 76 },
]

const trafficData = [
  { name: "Mån", visitors: 420, pageviews: 1260 },
  { name: "Tis", visitors: 380, pageviews: 1140 },
  { name: "Ons", visitors: 510, pageviews: 1530 },
  { name: "Tor", visitors: 460, pageviews: 1380 },
  { name: "Fre", visitors: 620, pageviews: 1860 },
  { name: "Lör", visitors: 710, pageviews: 2130 },
  { name: "Sön", visitors: 590, pageviews: 1770 },
]

const topProducts = [
  { name: "T-shirt - Svart", sales: 145, revenue: "36,105 kr" },
  { name: "Huvtröja - Grå", sales: 98, revenue: "48,902 kr" },
  { name: "Keps - Vit", sales: 87, revenue: "17,313 kr" },
  { name: "Jeans - Blå", sales: 76, revenue: "45,600 kr" },
  { name: "Skor - Vita", sales: 65, revenue: "58,500 kr" },
]

export default function StatistikPage() {
  const [timeRange, setTimeRange] = useState("30")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Statistik</h1>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Välj tidsperiod" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Senaste 7 dagarna</SelectItem>
            <SelectItem value="30">Senaste 30 dagarna</SelectItem>
            <SelectItem value="90">Senaste 90 dagarna</SelectItem>
            <SelectItem value="365">Senaste året</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Totala intäkter</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45,231 kr</div>
            <p className="flex items-center text-xs text-muted-foreground">
              <ArrowUp className="mr-1 h-3 w-3 text-green-500" />
              <span className="text-green-500">+20.1%</span>
              <span className="ml-1">från förra månaden</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ordrar</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+234</div>
            <p className="flex items-center text-xs text-muted-foreground">
              <ArrowUp className="mr-1 h-3 w-3 text-green-500" />
              <span className="text-green-500">+12%</span>
              <span className="ml-1">från förra månaden</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Besökare</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3,892</div>
            <p className="flex items-center text-xs text-muted-foreground">
              <ArrowUp className="mr-1 h-3 w-3 text-green-500" />
              <span className="text-green-500">+8.2%</span>
              <span className="ml-1">från förra månaden</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Konverteringsgrad</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6.01%</div>
            <p className="flex items-center text-xs text-muted-foreground">
              <ArrowDown className="mr-1 h-3 w-3 text-red-500" />
              <span className="text-red-500">-2.4%</span>
              <span className="ml-1">från förra månaden</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Försäljning</CardTitle>
          <CardDescription>
            Din försäljning under de senaste 12 månaderna
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value} kr`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                              Försäljning
                            </span>
                            <span className="font-bold text-muted-foreground">
                              {payload[0].value} kr
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="sales" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Traffic and Orders */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Trafik</CardTitle>
            <CardDescription>
              Besökare och sidvisningar senaste veckan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trafficData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                          <div className="grid gap-2">
                            <div className="flex flex-col">
                              <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Besökare
                              </span>
                              <span className="font-bold">
                                {payload[0].value}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Sidvisningar
                              </span>
                              <span className="font-bold">
                                {payload[1].value}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="visitors"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="stroke-primary"
                />
                <Line
                  type="monotone"
                  dataKey="pageviews"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="stroke-muted-foreground"
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ordrar per månad</CardTitle>
            <CardDescription>
              Antal ordrar de senaste 12 månaderna
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                          <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                              Ordrar
                            </span>
                            <span className="font-bold">
                              {payload[0].value}
                            </span>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="stroke-primary"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle>Toppsäljare</CardTitle>
          <CardDescription>
            Dina mest sålda produkter denna månad
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {topProducts.map((product, index) => (
              <div key={product.name} className="flex items-center">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                  <Package className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="ml-4 space-y-1 flex-1">
                  <p className="text-sm font-medium leading-none">
                    {product.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {product.sales} sålda
                  </p>
                </div>
                <div className="ml-auto font-medium">{product.revenue}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Additional Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Genomsnittligt ordervärde</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">193 kr</div>
            <p className="text-xs text-muted-foreground mt-1">
              +5% från förra månaden
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Nya kunder</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">+48</div>
            <p className="text-xs text-muted-foreground mt-1">
              Denna månad
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Återkommande kunder</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">42%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Av alla ordrar
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
