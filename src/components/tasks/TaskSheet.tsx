'use client'

import { useRouter } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

interface TaskSheetProps {
  children: React.ReactNode
  // Where closing leads. Without it the sheet goes back in history, which is
  // the list it was opened from. A direct visit has no such entry, so that
  // page passes the list URL instead.
  closeTo?: string
}

// The URL is the source of truth: the sheet is always open while mounted,
// and closing it is a navigation. Controlled `open` matters: the router keeps
// visited pages alive, and an uncontrolled sheet would come back closed on
// forward navigation.
const TaskSheet = ({ children, closeTo }: TaskSheetProps) => {
  const router = useRouter()

  const close = () => {
    if (closeTo) {
      router.push(closeTo)
    } else {
      router.back()
    }
  }

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <SheetContent
        aria-describedby={undefined}
        className="w-full gap-0 data-[side=right]:sm:max-w-xl"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Task details</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6 pt-12">{children}</div>
      </SheetContent>
    </Sheet>
  )
}

export default TaskSheet
