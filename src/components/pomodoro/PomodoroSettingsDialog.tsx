'use client'

import { useState } from 'react'
import { SettingsIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { usePomodoro } from '@/hooks/use-pomodoro'
import {
  DEFAULT_SETTINGS,
  SETTINGS_LIMITS,
  parseSettings,
} from '@/lib/pomodoro/settings'
import { pomodoroActions } from '@/lib/pomodoro/store'
import type { PomodoroSettings } from '@/types/pomodoro'

const FIELDS: { name: keyof PomodoroSettings; label: string }[] = [
  { name: 'focusMinutes', label: 'Focus, min' },
  { name: 'shortBreakMinutes', label: 'Short break, min' },
  { name: 'longBreakMinutes', label: 'Long break, min' },
  { name: 'sessionsPerCycle', label: 'Focus sessions per cycle' },
]

const readSettings = (formData: FormData) =>
  parseSettings(
    Object.fromEntries(
      FIELDS.map(({ name }) => [name, Number(formData.get(name))]),
    ),
  )

const PomodoroSettingsDialog = () => {
  const { settings } = usePomodoro()
  const [open, setOpen] = useState(false)
  const [formKey, setFormKey] = useState(0)

  const save = (formData: FormData) => {
    pomodoroActions.updateSettings(readSettings(formData))
    setOpen(false)
  }

  const resetToDefaults = () => {
    pomodoroActions.updateSettings(DEFAULT_SETTINGS)
    setFormKey((key) => key + 1)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <SettingsIcon />
          Settings
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Timer settings</DialogTitle>
          <DialogDescription>
            Changes apply from the next phase. They are saved in this browser.
          </DialogDescription>
        </DialogHeader>
        <form key={formKey} action={save} className="flex flex-col gap-6">
          <FieldGroup className="grid grid-cols-2 gap-4">
            {FIELDS.map(({ name, label }) => (
              <Field key={name}>
                <FieldLabel htmlFor={`pomodoro-${name}`}>{label}</FieldLabel>
                <Input
                  id={`pomodoro-${name}`}
                  name={name}
                  type="number"
                  inputMode="numeric"
                  required
                  step={1}
                  min={SETTINGS_LIMITS[name].min}
                  max={SETTINGS_LIMITS[name].max}
                  defaultValue={settings[name]}
                />
              </Field>
            ))}
          </FieldGroup>
          <DialogFooter className="sm:justify-between">
            <Button type="button" variant="ghost" onClick={resetToDefaults}>
              Reset to 25 / 5 / 20 × 4
            </Button>
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit">Save</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default PomodoroSettingsDialog
