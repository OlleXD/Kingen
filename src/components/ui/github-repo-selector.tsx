"use client"

import { useState } from "react"
import { Github, ChevronDown, Check } from "lucide-react"
import { Button } from "./button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import { Input } from "./input"
import { Label } from "./label"

type GitHubRepoSelectorProps = {
  onRepoSelect: (repoUrl: string, branch: string) => void
  disabled?: boolean
}

export function GitHubRepoSelector({
  onRepoSelect,
  disabled = false,
}: GitHubRepoSelectorProps) {
  const [open, setOpen] = useState(false)
  const [repoUrl, setRepoUrl] = useState("")
  const [branch, setBranch] = useState("main")
  const [error, setError] = useState<string | null>(null)

  const validateGitHubUrl = (url: string): boolean => {
    const githubPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/
    return githubPattern.test(url)
  }

  const handleConnect = () => {
    setError(null)

    if (!repoUrl.trim()) {
      setError("Vänligen ange en GitHub-URL")
      return
    }

    if (!validateGitHubUrl(repoUrl)) {
      setError("Ogiltig GitHub-URL. Format: https://github.com/användarnamn/repo")
      return
    }

    if (!branch.trim()) {
      setError("Vänligen ange en branch")
      return
    }

    onRepoSelect(repoUrl, branch)
    setOpen(false)
    setRepoUrl("")
    setBranch("main")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <Github className="mr-2 h-4 w-4" />
          Koppla GitHub-repo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Koppla GitHub-repository</DialogTitle>
          <DialogDescription>
            Ange URL:en till ditt GitHub-repository och välj branch att deploya från
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="repo-url">Repository URL</Label>
            <Input
              id="repo-url"
              placeholder="https://github.com/username/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="col-span-3"
            />
            <p className="text-xs text-muted-foreground">
              Exempel: https://github.com/username/my-website
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="branch">Branch</Label>
            <Input
              id="branch"
              placeholder="main"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="col-span-3"
            />
            <p className="text-xs text-muted-foreground">
              Vanligtvis "main" eller "master"
            </p>
          </div>
          {error && (
            <div className="text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="rounded-lg border p-4 bg-muted/50">
            <h4 className="text-sm font-medium mb-2">OBS:</h4>
            <p className="text-xs text-muted-foreground">
              För att detta ska fungera måste ditt repository vara publikt, eller så måste
              du ha gett Fenro åtkomst till ditt privata repository via GitHub OAuth.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Avbryt
          </Button>
          <Button onClick={handleConnect}>
            <Check className="mr-2 h-4 w-4" />
            Koppla repository
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

