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
          {modal}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
