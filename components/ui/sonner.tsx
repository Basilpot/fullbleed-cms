"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

// M3 snackbar: inverse surface, 4dp corners, bottom of the screen.
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      mobileOffset={{ bottom: 104 }}
      style={
        {
          "--normal-bg": "var(--md-inverse-surface)",
          "--normal-text": "var(--md-inverse-on-surface)",
          "--normal-border": "transparent",
          "--border-radius": "12px",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}
