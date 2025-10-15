"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Plus, UserPlus } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

type TeamMember = {
  id: string
  email: string
  full_name: string | null
  role: 'owner' | 'admin'
  user_id: string
}

export default function TeamPage() {
  const params = useParams()
  const websiteId = params.websiteId as string
  const supabase = createClient()
  const { user } = useAuth()
  
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentUserRole, setCurrentUserRole] = useState<'owner' | 'admin' | null>(null)

  useEffect(() => {
    fetchTeamMembers()
  }, [websiteId])

  const fetchTeamMembers = async () => {
    setLoading(true)
    
    // Fetch website owner info
    const { data: website } = await supabase
      .from('websites')
      .select('owner_id')
      .eq('id', websiteId)
      .single()

    // Fetch all members
    const { data: members, error } = await supabase
      .from('website_members')
      .select(`
        id,
        user_id,
        role,
        profiles:user_id (
          email,
          full_name
        )
      `)
      .eq('website_id', websiteId)

    if (error) {
      console.error('Error fetching team members:', error)
    } else if (members) {
      const formattedMembers = members.map(m => ({
        id: m.id,
        user_id: m.user_id,
        email: (m.profiles as any)?.email || '',
        full_name: (m.profiles as any)?.full_name || null,
        role: m.role as 'owner' | 'admin'
      }))
      setTeamMembers(formattedMembers)
      
      // Set current user role
      const currentMember = formattedMembers.find(m => m.user_id === user?.id)
      setCurrentUserRole(currentMember?.role || null)
    }
    setLoading(false)
  }

  const handleAddMember = async () => {
    if (!email.trim()) return
    
    setAdding(true)
    setError(null)

    try {
      // 1. Check if user exists in profiles
      console.log('Searching for email:', email.toLowerCase().trim())
      
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', email.toLowerCase().trim())
        .single()

      console.log('Profile search result:', { profile, profileError })

      if (profileError || !profile) {
        console.error('Profile not found:', profileError)
        setError('Denna användare finns inte')
        setAdding(false)
        return
      }

      // 2. Check if user is already a member
      const existingMember = teamMembers.find(m => m.user_id === profile.id)
      if (existingMember) {
        setError('Denna medlem finns redan')
        setAdding(false)
        return
      }

      // 3. Add member with admin role
      const { error: insertError } = await supabase
        .from('website_members')
        .insert([
          {
            website_id: websiteId,
            user_id: profile.id,
            role: 'admin',
            invited_by: user?.id
          }
        ])

      if (insertError) {
        console.error('Error adding member:', insertError)
        setError('Kunde inte lägga till medlem')
        setAdding(false)
        return
      }

      // 4. Refresh members list
      await fetchTeamMembers()
      setEmail('')
      setIsAddDialogOpen(false)
    } catch (err) {
      console.error('Error:', err)
      setError('Ett fel uppstod')
    }
    setAdding(false)
  }

  const handleRemoveMember = async (memberId: string, memberUserId: string) => {
    // Don't allow removing owner
    const member = teamMembers.find(m => m.id === memberId)
    if (member?.role === 'owner') {
      alert('Kan inte ta bort ägaren')
      return
    }

    if (!confirm('Är du säker på att du vill ta bort denna medlem?')) return

    const { error } = await supabase
      .from('website_members')
      .delete()
      .eq('id', memberId)

    if (error) {
      console.error('Error removing member:', error)
      alert('Kunde inte ta bort medlem')
    } else {
      await fetchTeamMembers()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Laddar team...</p>
      </div>
    )
  }

  const isOwner = currentUserRole === 'owner'
  
  console.log('Current user:', user?.id)
  console.log('Current user role:', currentUserRole)
  console.log('Is owner:', isOwner)
  console.log('Team members:', teamMembers)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Team</h1>
        {isOwner && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEmail(''); setError(null); }}>
                <Plus className="mr-2 h-4 w-4" />
                Lägg till medlem
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Lägg till teammedlem</DialogTitle>
                <DialogDescription>
                  Bjud in en ny medlem till din webbplats. Medlemmen måste ha ett befintligt konto.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">E-postadress</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="namn@example.com"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddMember()
                      }
                    }}
                  />
                  {error && (
                    <p className="text-sm text-red-500">{error}</p>
                  )}
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-sm text-muted-foreground">
                    <strong>OBS:</strong> Medlemmar får admin-rättigheter och kan göra alla ändringar på webbplatsen.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Avbryt
                </Button>
                <Button onClick={handleAddMember} disabled={adding}>
                  {adding ? 'Lägger till...' : 'Lägg till'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Teammedlemmar</CardTitle>
          <CardDescription>
            {isOwner 
              ? 'Hantera dina teammedlemmar. Alla medlemmar har admin-rättigheter.'
              : 'Visa teammedlemmar för denna webbplats.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namn</TableHead>
                <TableHead>E-post</TableHead>
                <TableHead>Roll</TableHead>
                {isOwner && <TableHead className="text-right">Åtgärder</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {teamMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    {member.full_name || 'Ingen namn'}
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={member.role === 'owner' ? 'default' : 'secondary'}
                    >
                      {member.role === 'owner' ? 'Ägare' : 'Admin'}
                    </Badge>
                  </TableCell>
                  {isOwner && (
                    <TableCell className="text-right">
                      {member.role !== 'owner' ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Öppna meny</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleRemoveMember(member.id, member.user_id)}
                              className="text-red-600"
                            >
                              Ta bort
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
