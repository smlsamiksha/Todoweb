import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const TITLES = [
  { match: '/dashboard', title: 'Dashboard' },
  { match: '/tasks/upcoming', title: 'Upcoming Tasks' },
  { match: '/tasks/completed', title: 'Completed Tasks' },
  { match: '/tasks/overdue', title: 'Overdue Tasks' },
  { match: '/tasks', title: 'All Tasks' },
  { match: '/profile', title: 'Profile & Settings' },
]

function pageTitle(pathname) {
  const found = TITLES.find((item) => pathname === item.match || pathname.startsWith(`${item.match}/`))
  return found ? found.title : 'Personal To-Do'
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Topbar title={pageTitle(pathname)} onMenuClick={() => setSidebarOpen(true)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
