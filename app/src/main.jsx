import { createRoot } from 'react-dom/client'
import { Button } from '@/components/ui/button'
import '@/index.css'

const variants = [
  ['default', 'Основная'],
  ['outline', 'С обводкой'],
  ['secondary', 'Второстепенная'],
  ['ghost', 'Без фона'],
  ['destructive', 'Удаление'],
  ['link', 'Ссылка'],
]

createRoot(document.getElementById('root')).render(
  <main className="mx-auto max-w-3xl p-6">
    <h1 className="text-2xl font-semibold">Запись к мастеру</h1>
    <section className="mt-8">
      <h2 className="text-lg font-medium">Варианты кнопки</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-3">
        {variants.map(([variant, label]) => (
          <div key={variant} className="grid gap-2">
            <code className="text-sm text-muted-foreground">{variant}</code>
            <Button type="button" variant={variant} className="min-h-[44px]">
              {label}
            </Button>
          </div>
        ))}
      </div>
    </section>
  </main>,
)
