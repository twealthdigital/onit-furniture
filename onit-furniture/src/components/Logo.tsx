import raw from '../assets/onit-logo.svg?raw'

type Props = { className?: string }

// Inlined so the logo takes the text colour via currentColor
export default function Logo({ className = '' }: Props) {
  return (
    <span
      role="img"
      aria-label="Onit Furniture"
      className={`inline-block [&>svg]:block [&>svg]:h-full [&>svg]:w-auto ${className}`}
      dangerouslySetInnerHTML={{ __html: raw }}
    />
  )
}
