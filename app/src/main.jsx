import { createRoot } from 'react-dom/client'
import { CalendarPlus, ReceiptText, Scissors } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { AppointmentDialog } from '@/components/AppointmentDialog'
import { Card, CardDescription, CardHeader } from '@/components/ui/card'
import '@/index.css'

const sections = [
  {
    title: 'Новая запись',
    icon: CalendarPlus,
    badge: 'Макет',
    action: <AppointmentDialog />,
    description: 'Записи пока не сохраняются.',
  },
  {
    title: 'Отчёт за месяц',
    icon: ReceiptText,
    description: 'Здесь появятся расходы за текущий месяц по валютам.',
  },
]

function SectionCard({ title, icon: Icon, badge, description, action }) {
  return (
    <Card className="rounded-2xl text-[#1d2d35] ring-[#d6e0dc] sm:[--card-spacing:24px]">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Icon aria-hidden="true" className="size-6 text-[#21634c]" />
          <h2 className="text-xl font-semibold sm:text-[22px]">{title}</h2>
          {badge && (
            <Badge className="ml-auto h-6 bg-[#e5f2eb] text-[#21634c]">{badge}</Badge>
          )}
        </div>
        <CardDescription className="text-base leading-6 text-[#52636a]">
          {description}
        </CardDescription>
        {action}
      </CardHeader>
    </Card>
  )
}

createRoot(document.getElementById('root')).render(
  <div className="min-h-screen bg-[#f2f5f4] text-[#1d2d35]">
    <main className="mx-auto max-w-[600px] space-y-5 px-4 py-6 sm:py-8">
      <header className="mb-6">
        <p className="mb-2 flex items-center gap-2 text-sm font-medium text-[#386254]">
          <Scissors aria-hidden="true" className="size-4" />
          Барбершоп · 4 мастера · 10:00–22:00
        </p>
        <h1 className="text-3xl font-bold tracking-tight">Запись к мастеру</h1>
      </header>
      {sections.map(section => <SectionCard key={section.title} {...section} />)}
    </main>
  </div>,
)
