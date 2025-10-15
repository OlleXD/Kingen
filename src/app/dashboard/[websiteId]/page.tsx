"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ArrowUpRight, DollarSign, Package, ShoppingCart, Users } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

export default function Page() {
  const params = useParams()
  const websiteId = params.websiteId as string
  const stats = [
    {
      title: "Totala intäkter",
      value: "45,231 kr",
      change: "+20.1% från förra månaden",
      icon: DollarSign,
    },
    {
      title: "Nya ordrar",
      value: "+23",
      change: "+12% från förra månaden",
      icon: ShoppingCart,
    },
    {
      title: "Produkter",
      value: "127",
      change: "+8 nya produkter",
      icon: Package,
    },
    {
      title: "Aktiva kunder",
      value: "+573",
      change: "+48 nya denna månad",
      icon: Users,
    },
  ]

  const recentOrders = [
    {
      order: "#3210",
      customer: "Olle Andersson",
      status: "Skickad",
      total: "747 kr",
    },
    {
      order: "#3209",
      customer: "Lisa Svensson",
      status: "Behandlas",
      total: "448 kr",
    },
    {
      order: "#3208",
      customer: "Kalle Nilsson",
      status: "Skickad",
      total: "199 kr",
    },
    {
      order: "#3207",
      customer: "Emma Karlsson",
      status: "Behandlas",
      total: "899 kr",
    },
    {
      order: "#3206",
      customer: "Viktor Johansson",
      status: "Skickad",
      total: "1,299 kr",
    },
  ]

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Översikt</h1>
        <Button asChild>
          <Link href={`/dashboard/${websiteId}/produkter`}>Lägg till produkt</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Senaste ordrar</CardTitle>
            <CardDescription>
              Dina senaste 5 ordrar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {recentOrders.map((order) => (
                <div key={order.order} className="flex items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {order.customer}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Order {order.order}
                    </p>
                  </div>
                  <div className="ml-auto font-medium">
                    <span className="text-sm text-muted-foreground mr-2">
                      {order.status}
                    </span>
                    {order.total}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Snabblänkar</CardTitle>
            <CardDescription>
              Hantera din webbutik
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href={`/dashboard/${websiteId}/produkter`}>
                Hantera produkter
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href={`/dashboard/${websiteId}/ordrar`}>
                Visa alla ordrar
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href={`/dashboard/${websiteId}/kunder`}>
                Kundregister
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href={`/dashboard/${websiteId}/hemsida`}>
                Redigera hemsida
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href={`/dashboard/${websiteId}/statistik`}>
                Visa statistik
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
