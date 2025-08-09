import Link from 'next/link'
import { Button } from './button'
import { cn } from '@/lib/utils'

type Props = {
  href: string
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function QuickAction({ href, icon, children, className }: Props) {
  return (
    <Link href={href} className="block">
      <Button
        variant="outline"
        className={cn('w-full justify-start rounded-xl border-border text-foreground hover:bg-accent', className)}
      >
        {icon ? <span className="w-4 h-4 mr-2 inline-flex items-center">{icon}</span> : null}
        {children}
      </Button>
    </Link>
  )
}
