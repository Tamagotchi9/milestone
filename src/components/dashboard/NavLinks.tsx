'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { CalendarCheck, LayoutDashboard, Sprout, Timer } from 'lucide-react'
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar'

const routes = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Today', href: '/dashboard/tasks', icon: CalendarCheck },
  { name: 'Pomidoro', href: '/dashboard/pomidoro', icon: Timer },
  { name: 'Habits', href: '/dashboard/habits', icon: Sprout },
]

const NavMenu = ({ currentRoute }: { currentRoute: string | null }) => {
  // A section stays active on its nested URLs (/dashboard/tasks/<id> keeps
  // Today active). /dashboard is the parent of every route, so it only
  // matches exactly.
  const isActiveLink = (href: string) =>
    currentRoute === href ||
    (href !== '/dashboard' && !!currentRoute?.startsWith(`${href}/`))
  // On mobile the menu is an overlay, so close it once a page is chosen.
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      {routes.map(({ name, href, icon: Icon }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            isActive={isActiveLink(href)}
            tooltip={name}
            asChild
          >
            <Link
              href={href}
              aria-current={isActiveLink(href) ? 'page' : undefined}
              onClick={() => setOpenMobile(false)}
            >
              <Icon />
              <span>{name}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

const NavLinks = () => <NavMenu currentRoute={usePathname()} />

// Under a dynamic route like /dashboard/tasks/[id] the pathname is unknown at
// build time, so usePathname suspends. The fallback keeps the links in the
// static shell, just without the active one.
export const NavLinksFallback = () => <NavMenu currentRoute={null} />

export default NavLinks
