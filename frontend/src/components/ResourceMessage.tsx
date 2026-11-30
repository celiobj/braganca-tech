import { AlertCircle, LoaderCircle } from 'lucide-react'

export function LoadingMessage({ label }: { label: string }) {
  return (
    <div className="resource-message" role="status">
      <LoaderCircle aria-hidden="true" className="spin" size={20} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="resource-message resource-error" role="alert">
      <AlertCircle aria-hidden="true" size={20} />
      <span>{message}</span>
    </div>
  )
}
