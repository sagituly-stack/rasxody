import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogClose, DialogContent, DialogDescription,
  DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'

const fields = [
  {
    name: 'master', label: 'Мастер', initial: 'master-1',
    options: [1, 2, 3, 4].map(n => [`master-${n}`, `Мастер ${n}`]),
  },
  { name: 'date', label: 'Дата', type: 'date', min: '0001-01-01', max: '9999-12-31' },
  { name: 'start', label: 'Начало', type: 'time', initial: '10:00', min: '10:00', max: '21:30', step: 1800 },
  {
    name: 'duration', label: 'Длительность', initial: '30',
    options: ['30', '60', '90'].map(value => [value, `${value} минут`]),
  },
  {
    name: 'gender', label: 'Пол клиента',
    options: [['', 'Выберите'], ['male', 'Мужчина'], ['female', 'Женщина']],
  },
  { name: 'age', label: 'Возраст, лет', type: 'number', min: 0, max: 120, step: 1, inputMode: 'numeric', placeholder: '28' },
  {
    name: 'category', label: 'Категория стрижки',
    options: [
      ['', 'Выберите категорию'], ['mens', 'Мужская стрижка'],
      ['womens', 'Женская стрижка'], ['childrens', 'Детская стрижка'], ['other', 'Другое'],
    ],
  },
  {
    name: 'difficulty', label: 'Сложность',
    options: [['', 'Выберите сложность'], ['easy', 'Простая'], ['medium', 'Средняя'], ['hard', 'Сложная']],
  },
  { name: 'comment', label: 'Комментарий (необязательно)', rows: 3, placeholder: 'Пожелания к стрижке' },
]

const initialValues = Object.fromEntries(fields.map(({ name, initial }) => [name, initial ?? '']))

function AppointmentField({ field, value, onChange }) {
  const { name, label, options, initial, ...attributes } = field
  const comment = name === 'comment'
  const Control = options ? 'select' : comment ? 'textarea' : Input
  return (
    <div className={comment ? 'grid gap-2 sm:col-span-2' : 'grid min-w-0 gap-2'}>
      <Label htmlFor={name}>{label}</Label>
      <Control
        {...attributes}
        id={name}
        name={name}
        required={!comment}
        value={value}
        onChange={onChange}
        className="min-h-11 w-full min-w-0 rounded-lg border border-[#82978e] bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-[#21634c]"
      >
        {options?.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </Control>
    </div>
  )
}

export function AppointmentForm() {
  const [values, setValues] = useState(initialValues)
  function updateField(event) {
    const { name, value } = event.target
    setValues(previous => ({ ...previous, [name]: value }))
  }

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={event => event.preventDefault()}>
      {fields.map(field => (
        <AppointmentField key={field.name} field={field} value={values[field.name]} onChange={updateField} />
      ))}
      <Button type="button" disabled className="min-h-11 sm:col-span-2">
        Записать (позже)
      </Button>
    </form>
  )
}

export function AppointmentDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="xl">Открыть форму</Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[90dvh] grid-cols-1 overflow-y-auto text-[#1d2d35] sm:max-w-xl sm:p-6">
        <DialogHeader className="pr-10">
          <DialogTitle className="text-xl font-semibold">Новая запись</DialogTitle>
          <DialogDescription>Макет формы. Записи пока не сохраняются.</DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <Button variant="ghost" className="absolute top-2 right-2 size-11" aria-label="Закрыть">
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
        <AppointmentForm />
      </DialogContent>
    </Dialog>
  )
}
