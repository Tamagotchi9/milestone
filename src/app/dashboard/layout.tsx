import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import AppSidebar from '@/components/dashboard/AppSidebar'

export default function DashboardLayout({
  children,
  modal,
}: LayoutProps<'/dashboard'>) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-12 shrink-0 items-center border-b px-2">
            <SidebarTrigger />
          </header>
          <div className="flex flex-1 flex-col">{children}</div>
          {/* A click on a task card is intercepted by @modal/(.)tasks/[id]
              and opens the task in a sheet over the list. A direct visit or
              a reload of /dashboard/tasks/[id] renders the full page. */}
          {modal}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
