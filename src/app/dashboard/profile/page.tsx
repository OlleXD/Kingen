"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Camera, X } from "lucide-react";

type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  bio: string;
  avatarDataUrl?: string | null;
};

const LS_KEY = "app.profile";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>({
    firstName: "",
    lastName: "",
    email: "",
    bio: "",
    avatarDataUrl: null,
  });
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch {}
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(profile));
    } finally {
      setTimeout(() => setSaving(false), 500);
    }
  };

  const onAvatarPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((p) => ({ ...p, avatarDataUrl: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => setProfile((p) => ({ ...p, avatarDataUrl: null }));

  return (
    <div className="min-h-svh w-full">
      <div className="mx-auto max-w-5xl h-full overflow-y-auto p-8 md:py-12 space-y-10">
        <div className="flex items-center justify-end">
          <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
        </div>

      {/* Primary profile section */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Picture, name and email</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-8">
            <div className="relative">
              <div className="size-40 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                {profile.avatarDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatarDataUrl} alt="avatar" className="size-full object-cover" />
                ) : (
                  <Camera className="size-10 text-muted-foreground" />
                )}
              </div>
              {profile.avatarDataUrl && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="absolute -right-2 -top-2"
                  onClick={removeAvatar}
                  aria-label="Remove avatar"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onAvatarPick}
              />
              <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                Upload picture
              </Button>
            </div>

            <div className="w-full grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="firstName">First name</Label>
                <Input id="firstName" value={profile.firstName} onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))} placeholder="Jane" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input id="lastName" value={profile.lastName} onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))} placeholder="Doe" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} placeholder="jane@example.com" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional information section */}
      <Card>
        <CardHeader>
          <CardTitle>Additional information</CardTitle>
          <CardDescription>Bio and security</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-7">
            <div className="grid gap-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={profile.bio} onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} placeholder="A short description about you" className="min-h-28" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="current">Current password</Label>
              <Input id="current" type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="next">New password</Label>
              <Input id="next" type="password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm">Confirm new password</Label>
              <Input id="confirm" type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
            </div>
            <div>
              <Button type="button" variant="outline" onClick={() => setPasswords({ current: "", next: "", confirm: "" })}>
                Clear password fields
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
