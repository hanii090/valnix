interface StatCardProps {
  value: string | number
  label: string
  variant?: 'default' | 'gradient' | 'colored'
  color?: string
}

export function StatCard({ value, label, variant = 'default', color }: StatCardProps) {
  const getValueClass = () => {
    switch (variant) {
      case 'gradient':
        return 'text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent mb-2'
      case 'colored':
        return `text-3xl md:text-4xl font-bold ${color} mb-2`
      default:
        return 'text-3xl md:text-4xl font-bold text-foreground mb-2'
    }
  }

  return (
    <div className="text-center group hover:scale-105 transition-transform duration-300">
      <div className={getValueClass()}>
        {value}
      </div>
      <div className="text-sm text-muted-foreground">
        {label}
      </div>
    </div>
  )
}
