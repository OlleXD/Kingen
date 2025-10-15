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
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { MoreHorizontal, Search, Download } from "lucide-react"

type OrderStatus = "Skickad" | "Behandlas" | "Avbruten" | "Levererad"

type Order = {
  id: string
  order: string
  customer: string
  date: string
  status: OrderStatus
  total: string
  items: { product: string; quantity: number; price: string }[]
  shippingAddress: string
}

export default function OrdrarPage() {
  const [orders, setOrders] = useState<Order[]>([
    {
      id: "1",
      order: "#3210",
      customer: "Olle Andersson",
      date: "18 september 2025",
      status: "Skickad",
      total: "747",
      items: [
        { product: "T-shirt - Svart", quantity: 2, price: "249" },
        { product: "Keps - Vit", quantity: 1, price: "249" },
      ],
      shippingAddress: "Storgatan 1, 111 22 Stockholm",
    },
    {
      id: "2",
      order: "#3209",
      customer: "Lisa Svensson",
      date: "17 september 2025",
      status: "Behandlas",
      total: "448",
      items: [{ product: "Huvtröja - Grå", quantity: 1, price: "448" }],
      shippingAddress: "Vasagatan 10, 411 24 Göteborg",
    },
    {
      id: "3",
      order: "#3208",
      customer: "Kalle Nilsson",
      date: "17 september 2025",
      status: "Avbruten",
      total: "199",
      items: [{ product: "Keps - Vit", quantity: 1, price: "199" }],
      shippingAddress: "Järnvägsgatan 5, 211 20 Malmö",
    },
    {
      id: "4",
      order: "#3207",
      customer: "Emma Karlsson",
      date: "16 september 2025",
      status: "Levererad",
      total: "899",
      items: [
        { product: "T-shirt - Svart", quantity: 3, price: "249" },
        { product: "Keps - Vit", quantity: 1, price: "152" },
      ],
      shippingAddress: "Kungsgatan 15, 753 18 Uppsala",
    },
  ])

  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("Alla")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    )
  }

  const deleteOrder = (orderId: string) => {
    setOrders(orders.filter((order) => order.id !== orderId))
  }

  const viewOrderDetails = (order: Order) => {
    setSelectedOrder(order)
    setIsDetailsOpen(true)
  }

  const exportOrders = () => {
    const csv = [
      ["Order", "Kund", "Datum", "Status", "Summa"].join(","),
      ...filteredOrders.map((order) =>
        [order.order, order.customer, order.date, order.status, order.total + " kr"].join(
          ","
        )
      ),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "ordrar.csv"
    a.click()
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.order.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "Alla" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusVariant = (status: OrderStatus) => {
    switch (status) {
      case "Skickad":
        return "default"
      case "Behandlas":
        return "secondary"
      case "Levererad":
        return "outline"
      case "Avbruten":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Ordrar</h1>
        <Button onClick={exportOrders}>
          <Download className="mr-2 h-4 w-4" />
          Exportera
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alla ordrar</CardTitle>
          <CardDescription>
            Hantera dina ordrar och se deras status.
          </CardDescription>
          <div className="flex flex-col gap-4 pt-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Sök ordrar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filtrera status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Alla">Alla status</SelectItem>
                <SelectItem value="Behandlas">Behandlas</SelectItem>
                <SelectItem value="Skickad">Skickad</SelectItem>
                <SelectItem value="Levererad">Levererad</SelectItem>
                <SelectItem value="Avbruten">Avbruten</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Kund</TableHead>
                <TableHead>Datum</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Summa</TableHead>
                <TableHead className="text-right">Åtgärder</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow
                  key={order.id}
                  className="cursor-pointer"
                  onClick={() => viewOrderDetails(order)}
                >
                  <TableCell className="font-medium">{order.order}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{order.total} kr</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Öppna meny</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            viewOrderDetails(order)
                          }}
                        >
                          Visa detaljer
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            updateOrderStatus(order.id, "Behandlas")
                          }}
                        >
                          Markera som behandlas
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            updateOrderStatus(order.id, "Skickad")
                          }}
                        >
                          Markera som skickad
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            updateOrderStatus(order.id, "Levererad")
                          }}
                        >
                          Markera som levererad
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteOrder(order.id)
                          }}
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

      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Orderdetaljer {selectedOrder?.order}</DialogTitle>
            <DialogDescription>
              Information om ordern
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Kund
                  </p>
                  <p className="text-base">{selectedOrder.customer}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Datum
                  </p>
                  <p className="text-base">{selectedOrder.date}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Status
                  </p>
                  <Badge variant={getStatusVariant(selectedOrder.status)}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Totalt
                  </p>
                  <p className="text-base font-semibold">
                    {selectedOrder.total} kr
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Leveransadress
                </p>
                <p className="text-base">{selectedOrder.shippingAddress}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-3">
                  Produkter
                </p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produkt</TableHead>
                      <TableHead>Antal</TableHead>
                      <TableHead className="text-right">Pris</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{item.product}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell className="text-right">
                          {item.price} kr
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
