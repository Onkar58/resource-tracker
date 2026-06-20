"use client"

import { useState, useRef, useCallback } from "react"
import { Upload, FileIcon, X } from "lucide-react"
import { formatBytes } from "@/lib/format"
import { cn } from "@/lib/utils"

interface FileUploaderProps {
  accept?: string
  maxSizeBytes?: number
  file: File | null
  onSelect: (file: File | null) => void
  disabled?: boolean
}

const DEFAULT_MAX = 50 * 1024 * 1024 // 50MB

export function FileUploader({
  accept,
  maxSizeBytes = DEFAULT_MAX,
  file,
  onSelect,
  disabled,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateAndSet = useCallback(
    (f: File) => {
      if (f.size > maxSizeBytes) {
        setError(`File exceeds ${formatBytes(maxSizeBytes)} limit`)
        return
      }
      setError(null)
      onSelect(f)
    },
    [maxSizeBytes, onSelect]
  )

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const f = e.dataTransfer.files?.[0]
    if (f) validateAndSet(f)
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) validateAndSet(f)
  }

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-md border bg-muted/30 px-3 py-2.5">
        <FileIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
        </div>
        {!disabled && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-muted-foreground hover:text-foreground shrink-0"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 text-center cursor-pointer transition-colors",
          isDragging ? "border-foreground/40 bg-muted/50" : "border-muted-foreground/25 hover:border-muted-foreground/40",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <Upload className="h-5 w-5 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-muted-foreground">
          Max {formatBytes(maxSizeBytes)}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />
      </div>
      {error && <p className="text-xs text-destructive mt-1.5">{error}</p>}
    </div>
  )
}
