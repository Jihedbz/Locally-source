import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, File, Folder, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CleanupItem, tauriCommands } from '@/lib/tauriUtils'

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** unitIndex).toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`
}

interface CleanupPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectName: string
  projectPath: string
  onConfirm: (selectedPaths: string[]) => Promise<void>
  isBusy?: boolean
}

export function CleanupPreviewDialog({
  open,
  onOpenChange,
  projectName,
  projectPath,
  onConfirm,
  isBusy = false,
}: CleanupPreviewDialogProps) {
  const [items, setItems] = useState<CleanupItem[]>([])
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPreview = useCallback(async () => {
    if (!projectPath) return
    setIsLoading(true)
    setError(null)
    try {
      const preview = await tauriCommands.previewCleanProject(projectPath)
      setItems(preview.items)
      setSelectedPaths(new Set(preview.items.map((item) => item.relativePath)))
    } catch (err) {
      setItems([])
      setSelectedPaths(new Set())
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsLoading(false)
    }
  }, [projectPath])

  useEffect(() => {
    if (open) {
      loadPreview()
    } else {
      setItems([])
      setSelectedPaths(new Set())
      setError(null)
    }
  }, [open, loadPreview])

  const toggleItem = (relativePath: string) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev)
      if (next.has(relativePath)) {
        next.delete(relativePath)
      } else {
        next.add(relativePath)
      }
      return next
    })
  }

  const toggleAll = () => {
    if (selectedPaths.size === items.length) {
      setSelectedPaths(new Set())
    } else {
      setSelectedPaths(new Set(items.map((item) => item.relativePath)))
    }
  }

  const selectedSize = useMemo(
    () =>
      items
        .filter((item) => selectedPaths.has(item.relativePath))
        .reduce((sum, item) => sum + item.size, 0),
    [items, selectedPaths]
  )

  const handleConfirm = async () => {
    await onConfirm(Array.from(selectedPaths))
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && isBusy) return
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="max-w-lg sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-amber-500" />
            Clean {projectName}?
          </DialogTitle>
          <DialogDescription>
            Review the folders and files to remove. Uncheck any items you want to keep.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-muted/20 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Scanning project folders...
            </div>
          ) : error ? (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={loadPreview}>
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/70 bg-muted/20 py-10 text-center">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
              <p className="text-sm font-medium">Nothing to clean</p>
              <p className="text-xs text-muted-foreground">
                No temporary build folders or log files were found in this project.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Removable items ({items.length})
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={toggleAll}
                  disabled={isBusy}
                >
                  {selectedPaths.size === items.length ? 'Deselect all' : 'Select all'}
                </Button>
              </div>

              <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                {items.map((item) => {
                  const isChecked = selectedPaths.has(item.relativePath)
                  return (
                    <div
                      key={item.relativePath}
                      onClick={() => !isBusy && toggleItem(item.relativePath)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-2.5 text-sm transition-colors ${
                        isChecked
                          ? 'border-primary/40 bg-primary/5'
                          : 'border-border/60 hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Checkbox
                          checked={isChecked}
                          disabled={isBusy}
                          aria-label={`Select ${item.relativePath}`}
                          onClick={(event) => event.stopPropagation()}
                          onCheckedChange={() => toggleItem(item.relativePath)}
                        />
                        {item.isDir ? (
                          <Folder className="h-4 w-4 shrink-0 text-amber-500" />
                        ) : (
                          <File className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className="truncate font-mono text-xs" title={item.path}>
                          {item.relativePath}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">
                        {formatBytes(item.size)}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-sm">
                <span className="font-medium">
                  Total to free ({selectedPaths.size} {selectedPaths.size === 1 ? 'item' : 'items'})
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {formatBytes(selectedSize)}
                </span>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isBusy}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isBusy || isLoading || Boolean(error) || selectedPaths.size === 0}
          >
            {isBusy ? 'Cleaning...' : 'Clean project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
