import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { TASK_SECTION, TASK_SECTION_ORDER } from '@/lib/tasks/sections'

// The motto as a staircase: each line zooms in, from the year to the day.
const MOTTO = [
  {
    line: 'To win a year, you have to win a month.',
    className: 'text-lg text-muted-foreground/70 sm:text-xl',
  },
  {
    line: 'To win a month, you have to win a week.',
    className: 'text-xl text-muted-foreground sm:text-2xl',
  },
  {
    line: 'To win a week, you have to win a day.',
    className: 'text-2xl text-foreground/80 sm:text-3xl',
  },
] as const

const Home = () => (
  <div className="relative isolate flex flex-1 flex-col overflow-hidden">
    {/* Soft glow in the three section colours behind the motto */}
    <div
      aria-hidden
      className="absolute inset-x-0 top-0 -z-10 mx-auto h-[36rem] max-w-5xl bg-[radial-gradient(40%_50%_at_20%_30%,rgb(244_63_94/0.12),transparent),radial-gradient(40%_50%_at_55%_20%,rgb(245_158_11/0.12),transparent),radial-gradient(40%_50%_at_85%_35%,rgb(16_185_129/0.12),transparent)] blur-2xl"
    />

    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
      <Link href="/" className="rounded-md">
        {/* The logo file is the wordmark with wide margins around it;
            object-cover crops them away at this height. */}
        <Image
          src="/logo/milestone-logo-black.png"
          alt="Milestone"
          width={142}
          height={80}
          priority
          className="h-8 w-[142px] object-cover dark:invert"
        />
      </Link>
      <Button asChild variant="ghost">
        <Link href="/auth/sign-in">Sign in</Link>
      </Button>
    </header>

    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-14 px-6 pt-10 pb-20">
      <section aria-labelledby="motto" className="flex flex-col gap-8">
        <h1
          id="motto"
          className="flex flex-col gap-3 font-heading font-semibold tracking-tight text-balance"
        >
          {MOTTO.map(({ line, className }) => (
            <span key={line} className={className}>
              {line}
            </span>
          ))}
          <span className="text-5xl leading-none sm:text-7xl">
            Win{' '}
            <span className="bg-linear-to-r from-rose-500 via-amber-500 to-emerald-500 bg-clip-text text-transparent">
              today.
            </span>
          </span>
        </h1>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">
          Milestone keeps one plan: today. Sort what matters into three
          sections, tick it off, and let tomorrow take care of itself.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <Link href="/dashboard/tasks">
              Plan today
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/auth/sign-up">Create an account</Link>
          </Button>
        </div>
      </section>

      <section aria-label="How a day is planned">
        <ol className="grid gap-3 sm:grid-cols-3">
          {TASK_SECTION_ORDER.map((priority) => {
            const section = TASK_SECTION[priority]
            return (
              <li
                key={priority}
                className={cn(
                  'flex flex-col gap-1.5 rounded-2xl border p-5',
                  section.className,
                )}
              >
                <p className="flex items-center gap-2 font-heading font-semibold">
                  <span
                    aria-hidden
                    className={cn('size-2 rounded-full', section.dotClassName)}
                  />
                  {section.title}
                </p>
                <p className="text-sm text-muted-foreground">
                  {section.description}
                </p>
              </li>
            )
          })}
        </ol>
      </section>
    </main>
  </div>
)

export default Home
