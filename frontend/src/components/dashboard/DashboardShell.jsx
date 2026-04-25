import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

function MetricCard({ title, value, note, icon, iconWrap }) {
  return (
    <div className="group rounded-[28px] border border-[#eee5da] bg-white/95 p-5 shadow-[0_14px_34px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(15,23,42,0.1)]">
      <div className="flex items-start gap-4">
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl shadow-sm ${iconWrap}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#6b7280]">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#1f2937]">{value}</p>
          <p className="mt-2 text-xs font-medium text-[#9ca3af]">{note}</p>
        </div>
      </div>
    </div>
  )
}

export function DashboardPanel({ children, className = '' }) {
  return (
    <section className={`rounded-[30px] border border-[#eee5da] bg-white/95 p-5 shadow-[0_16px_38px_rgba(15,23,42,0.06)] md:p-6 ${className}`}>
      {children}
    </section>
  )
}

export default function DashboardShell({
  title,
  subtitle,
  badge,
  heroNote,
  heroAction,
  tabs,
  currentSection,
  stats,
  children,
}) {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false)

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[34px] border border-[#ece5d9] bg-[linear-gradient(135deg,#fff6e9_0%,#fcfaf4_48%,#ebf7ef_100%)] px-6 py-7 shadow-[0_18px_42px_rgba(15,23,42,0.06)] sm:px-8 lg:px-10">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-8 top-6 h-28 w-28 rounded-full bg-[#ffe4cf] opacity-70 blur-3xl"></div>
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-[#dff2e4] opacity-70 blur-3xl"></div>
          <div className="absolute bottom-4 left-1/3 h-20 w-20 rounded-full bg-white/80 blur-2xl"></div>
          <div className="pattern-paws absolute inset-0 opacity-25"></div>
        </div>

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            {badge && (
              <p className="mb-3 inline-flex rounded-full border border-white/70 bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#ff8a1c] shadow-sm">
                {badge}
              </p>
            )}
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1f2937] sm:text-4xl">{title}</h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-7 text-[#5f6b76] sm:text-base">{subtitle}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {heroNote && (
              <p className="rounded-2xl border border-white/70 bg-white/70 px-4 py-3 text-sm font-semibold text-[#4b5563] shadow-sm">
                {heroNote}
              </p>
            )}
            {heroAction && (
              <Link
                to={heroAction.to}
                className="inline-flex items-center justify-center rounded-full bg-[#ff7f18] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(249,115,22,0.24)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-[0_16px_34px_rgba(249,115,22,0.3)]"
              >
                {heroAction.label}
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start">
        <div className="space-y-4">
          <nav className="overflow-x-auto pb-1 lg:sticky lg:top-24 lg:overflow-visible lg:pb-0">
            <motion.div
              animate={{ width: isSidebarExpanded ? 248 : 88 }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              onMouseEnter={() => setIsSidebarExpanded(true)}
              onMouseLeave={() => setIsSidebarExpanded(false)}
              className="hidden rounded-[28px] border border-[#eee5da] bg-white/92 p-3 shadow-[0_16px_34px_rgba(15,23,42,0.06)] backdrop-blur-xl lg:block"
            >
              <div className="mb-3 flex items-center justify-between px-2">
                <span className={`text-xs font-extrabold uppercase tracking-[0.24em] text-[#ff8a1c] transition duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0'}`}>
                  Menu
                </span>
                <span className="text-[#ff8a1c]">
                  {tabs[0]?.icon}
                </span>
              </div>

              <div className="space-y-2">
                {tabs.map((tab, index) => {
                  const isActive = currentSection === tab.key

                  return (
                    <motion.div
                      key={tab.key}
                      initial={false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                    >
                      <Link
                        to={tab.to}
                        className={`group flex items-center gap-3 overflow-hidden rounded-[22px] px-3 py-3 text-sm font-extrabold tracking-tight transition duration-300 ${
                          isActive
                            ? 'bg-[linear-gradient(135deg,#ff9a3d_0%,#ff7f18_100%)] text-white shadow-[0_14px_28px_rgba(249,115,22,0.22)]'
                            : 'text-[#5f6b76] hover:bg-[#fff7f1] hover:text-[#1f2937]'
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] bg-white/20 text-base shadow-sm">
                          {tab.icon}
                        </span>
                        <span className={`whitespace-nowrap transition duration-300 ${isSidebarExpanded ? 'opacity-100' : 'pointer-events-none translate-x-2 opacity-0'}`}>
                          {tab.label}
                        </span>
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            <div className="inline-flex min-w-full gap-3 rounded-[24px] border border-[#eee5da] bg-white/90 p-2 shadow-[0_10px_28px_rgba(15,23,42,0.04)] sm:min-w-0 lg:hidden">
              {tabs.map((tab) => {
                const isActive = currentSection === tab.key

                return (
                  <Link
                    key={tab.key}
                    to={tab.to}
                    className={`inline-flex min-w-fit items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-300 ${
                      isActive
                        ? 'bg-[#ff7f18] text-white shadow-[0_12px_24px_rgba(249,115,22,0.24)]'
                        : 'text-[#5f6b76] hover:bg-[#fff7f1] hover:text-[#1f2937]'
                    }`}
                  >
                    <span className="text-base">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </Link>
                )
              })}
            </div>
          </nav>
        </div>

        <div className="space-y-8 min-w-0">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <MetricCard key={stat.title} {...stat} />
            ))}
          </section>

          {children}
        </div>
      </div>
    </div>
  )
}
