"use client"

import { Select } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "cn"

export type ThemedSelectOption = {
  value: string
  label: string
}

type ThemedSelectProps = {
  id?: string
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly ThemedSelectOption[]
  placeholder?: string
  disabled?: boolean
  className?: string
}

export function ThemedSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  className,
}: ThemedSelectProps) {
  const items = placeholder
    ? [{ value: "", label: placeholder }, ...options]
    : options

  return (
    <Select.Root
      items={items}
      value={value}
      disabled={disabled}
      onValueChange={(nextValue) => onChange(nextValue ?? "")}
    >
      <Select.Trigger
        id={id}
        aria-label={label}
        className={cn(
          "flex w-full items-center justify-between gap-2 border border-input bg-background px-3 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 aria-expanded:border-ring",
          className
        )}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon>
          <ChevronDown aria-hidden className="size-4 opacity-70" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner alignItemWithTrigger={false} sideOffset={4}>
          <Select.Popup className="z-50 max-h-60 min-w-[var(--anchor-width)] overflow-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
            <Select.List>
              {items.map((item) => (
                <Select.Item
                  key={item.value}
                  value={item.value}
                  className="flex min-h-8 w-full cursor-default items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground data-[selected]:font-semibold"
                >
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check aria-hidden className="size-4" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
