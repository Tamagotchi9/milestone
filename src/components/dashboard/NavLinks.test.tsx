import { usePathname } from 'next/navigation'
import { describe, it, vi, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import NavLinks, { NavLinksFallback } from './NavLinks'
import { SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}))

const routes = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Today', href: '/dashboard/tasks' },
  { name: 'Pomidoro', href: '/dashboard/pomidoro' },
  { name: 'Habits', href: '/dashboard/habits' },
]

const Providers = ({ children }: { children: React.ReactNode }) => (
  <TooltipProvider>
    <SidebarProvider>{children}</SidebarProvider>
  </TooltipProvider>
)

const renderNavLinks = (href: string = '/dashboard') => {
  vi.mocked(usePathname).mockReturnValue(href)
  render(<NavLinks />, { wrapper: Providers })
}

describe('NavLinks', () => {
  it.each(routes)('links $name to its $href', ({ name, href }) => {
    renderNavLinks()

    const link = screen.getByRole('link', { name })

    expect(link).toHaveAttribute('href', href)
  })
  it.each(routes)('marks $name as active on $href', ({ name, href }) => {
    renderNavLinks(href)
    const link = screen.getByRole('link', { name })

    expect(link).toHaveAttribute('aria-current', 'page')
  })
  it('marks only one link as active', () => {
    renderNavLinks('/dashboard/tasks')

    const links = screen.getAllByRole('link', { current: 'page' })
    expect(links).toHaveLength(1)
  })
  it('marks no link as active on an unknown page', () => {
    renderNavLinks('/dashboard/unknown')

    const link = screen.queryByRole('link', { current: 'page' })
    expect(link).not.toBeInTheDocument()
  })
  it('marks Today as active on a task URL', () => {
    renderNavLinks('/dashboard/tasks/cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50')

    const links = screen.getAllByRole('link', { current: 'page' })
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName('Today')
  })
  it('does not mark a link active on a URL that only shares its prefix', () => {
    renderNavLinks('/dashboard/tasks-archive')

    const link = screen.queryByRole('link', { current: 'page' })
    expect(link).not.toBeInTheDocument()
  })
})

describe('NavLinksFallback', () => {
  it.each(routes)('links $name to its $href', ({ name, href }) => {
    render(<NavLinksFallback />, { wrapper: Providers })

    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
  })
  it('marks no link as active without reading the pathname', () => {
    vi.mocked(usePathname).mockClear()
    render(<NavLinksFallback />, { wrapper: Providers })

    expect(
      screen.queryByRole('link', { current: 'page' }),
    ).not.toBeInTheDocument()
    expect(usePathname).not.toHaveBeenCalled()
  })
})
