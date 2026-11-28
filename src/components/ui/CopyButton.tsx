import { useState } from 'react'

export interface CopyButtonProps {
  /** Value to copy to clipboard */
  value: string
  /** Timeout in ms before resetting copied state */
  timeout?: number
  /** Render function that receives copied state */
  children: (props: { copied: boolean; copy: () => void }) => React.ReactNode
}

export const CopyButton = ({
  value,
  timeout = 2000,
  children,
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), timeout)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  return <>{children({ copied, copy })}</>
}
