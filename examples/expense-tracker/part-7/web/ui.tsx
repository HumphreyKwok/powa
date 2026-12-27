import type { ComponentProps, ReactNode } from "react"

const CONTROL =
  "min-h-11 w-full rounded-md border border-slate-500 bg-white px-3"

export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      className={`min-h-11 rounded-md bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 disabled:bg-slate-500 ${className}`}
      {...props}
    />
  )
}

type FieldProps = ComponentProps<"input"> & { label: string }

export function Field({ label, ...props }: FieldProps) {
  return (
    <label className="grid gap-1 font-medium">
      {label}
      <input className={CONTROL} {...props} />
    </label>
  )
}

type SelectProps = ComponentProps<"select"> & { label: string }

export function Select({ label, ...props }: SelectProps) {
  return (
    <label className="grid gap-1 font-medium">
      {label}
      <select className={CONTROL} {...props} />
    </label>
  )
}

/** Read aloud by a screen reader as soon as the text changes. */
export function Message({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="min-h-6">
      {children}
    </p>
  )
}
