"use client"
import * as React from "react"

type ToastVariant = "default" | "destructive"

interface ToastState {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  open: boolean
}

type ToastAction =
  | { type: "ADD"; toast: Omit<ToastState, "id" | "open"> }
  | { type: "DISMISS"; id: string }
  | { type: "REMOVE"; id: string }

const listeners: Array<(state: ToastState[]) => void> = []
let memoryState: ToastState[] = []

function dispatch(action: ToastAction) {
  switch (action.type) {
    case "ADD":
      memoryState = [{ ...action.toast, id: String(Date.now()), open: true }, ...memoryState].slice(0, 3)
      break
    case "DISMISS":
      memoryState = memoryState.map((t) => t.id === action.id ? { ...t, open: false } : t)
      break
    case "REMOVE":
      memoryState = memoryState.filter((t) => t.id !== action.id)
      break
  }
  listeners.forEach((l) => l([...memoryState]))
}

export function toast(props: Omit<ToastState, "id" | "open">) {
  dispatch({ type: "ADD", toast: props })
}

export function useToast() {
  const [state, setState] = React.useState<ToastState[]>(memoryState)
  React.useEffect(() => {
    listeners.push(setState)
    return () => { const i = listeners.indexOf(setState); if (i > -1) listeners.splice(i, 1) }
  }, [])
  return {
    toasts: state,
    toast,
    dismiss: (id: string) => dispatch({ type: "DISMISS", id }),
  }
}
