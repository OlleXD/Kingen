"use client"

import { usePathname, useRouter, useParams } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Bell,
  CircleUser,
  Globe,
  HelpCircle,
  Home,
  LineChart,
  LogOut,
  Menu,
  Megaphone,
  Package,
  Package2,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useWebsite } from "@/contexts/WebsiteContext"
import { useEffect } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import Link from "next/link"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const params = useParams()
  const websiteId = params.websiteId as string
  const { signOut, user } = useAuth()
  const { currentWebsite, websites, setCurrentWebsite, loading } = useWebsite()

  // Verify user has access to this website
  useEffect(() => {
    if (!loading && user && websites.length > 0) {
      const website = websites.find(w => w.id === websiteId)
      if (!website) {
        // User doesn't have access to this website
        router.push('/websites')
      } else if (!currentWebsite || currentWebsite.id !== websiteId) {
        setCurrentWebsite(website)
      }
    }
  }, [websiteId, websites, loading, user, currentWebsite])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Laddar...</p>
      </div>
    )
  }

  const handleLogout = async () => {
    await signOut()
  }

  const handleSwitchWebsite = () => {
    router.push('/websites')
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Package2 className="h-6 w-6" />
              <span className="">Fenro</span>
            </Link>
            <Button variant="outline" size="icon" className="ml-auto h-8 w-8">
              <Bell className="h-4 w-4" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              <Link
                href={`/dashboard/${websiteId}`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}` && "bg-muted text-primary"
                )}
              >
                <Home className="h-4 w-4" />
                Översikt
              </Link>
              <Link
                href={`/dashboard/${websiteId}/hemsida`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/hemsida` && "bg-muted text-primary"
                )}
              >
                <Globe className="h-4 w-4" />
                Hemsida
              </Link>
              <Link
                href={`/dashboard/${websiteId}/produkter`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/produkter` && "bg-muted text-primary"
                )}
              >
                <Package className="h-4 w-4" />
                Produkter
              </Link>
              <Link
                href={`/dashboard/${websiteId}/ordrar`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/ordrar` && "bg-muted text-primary"
                )}
              >
                <ShoppingCart className="h-4 w-4" />
                Ordrar
                <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                  6
                </Badge>
              </Link>
              <Link
                href={`/dashboard/${websiteId}/kunder`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/kunder` && "bg-muted text-primary"
                )}
              >
                <Users className="h-4 w-4" />
                Kunder
              </Link>
              <Link
                href={`/dashboard/${websiteId}/marknadsforing`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/marknadsforing` && "bg-muted text-primary"
                )}
              >
                <Megaphone className="h-4 w-4" />
                Marknadsföring
              </Link>
              <Link
                href={`/dashboard/${websiteId}/statistik`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/statistik` && "bg-muted text-primary"
                )}
              >
                <LineChart className="h-4 w-4" />
                Statistik
              </Link>
              <Link
                href={`/dashboard/${websiteId}/team`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === `/dashboard/${websiteId}/team` && "bg-muted text-primary"
                )}
              >
                <Users className="h-4 w-4" />
                Team
              </Link>
              <Link
                href={`/dashboard/${websiteId}/installningar`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname.startsWith(`/dashboard/${websiteId}/installningar`) &&
                    "bg-muted text-primary"
                )}
              >
                <Settings className="h-4 w-4" />
                Inställningar
              </Link>
            </nav>
          </div>
          <div className="mt-auto p-4 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={handleSwitchWebsite}
            >
              <Globe className="h-4 w-4" />
              Byt webbplats
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logga ut
            </Button>
            <Link href="/dashboard/profile">
              <Button
                variant="ghost"
                className="w-full justify-start gap-4 rounded-lg px-2 py-6"
              >
                <CircleUser className="h-10 w-10" />
                <div className="text-left">
                  <p className="text-base font-semibold">Olle</p>
                  <p className="text-sm text-muted-foreground">Ägare</p>
                </div>
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <SheetHeader>
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              </SheetHeader>
              <nav className="grid gap-2 text-lg font-medium">
                <Link
                  href="/"
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <Package2 className="h-6 w-6" />
                  <span>Fenro</span>
                </Link>
                <Link
                  href={`/dashboard/${websiteId}`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}` && "bg-muted text-foreground"
                  )}
                >
                  <Home className="h-5 w-5" />
                  Översikt
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/hemsida`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/hemsida` && "bg-muted text-foreground"
                  )}
                >
                  <Globe className="h-5 w-5" />
                  Hemsida
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/produkter`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/produkter` && "bg-muted text-foreground"
                  )}
                >
                  <Package className="h-5 w-5" />
                  Produkter
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/ordrar`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/ordrar` && "bg-muted text-foreground"
                  )}
                >
                  <ShoppingCart className="h-5 w-5" />
                  Ordrar
                  <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                    6
                  </Badge>
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/kunder`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/kunder` && "bg-muted text-foreground"
                  )}
                >
                  <Users className="h-5 w-5" />
                  Kunder
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/marknadsforing`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/marknadsforing` && "bg-muted text-foreground"
                  )}
                >
                  <Megaphone className="h-5 w-5" />
                  Marknadsföring
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/statistik`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/statistik` && "bg-muted text-foreground"
                  )}
                >
                  <LineChart className="h-5 w-5" />
                  Statistik
                </Link>
                <Link
                  href={`/dashboard/${websiteId}/team`}
                  className={cn(
                    "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground",
                    pathname === `/dashboard/${websiteId}/team` && "bg-muted text-foreground"
                  )}
                >
                  <Users className="h-5 w-5" />
                  Team
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1" />
          <Button variant="outline" size="icon">
            <HelpCircle className="h-5 w-5" />
            <span className="sr-only">Hjälp</span>
          </Button>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
