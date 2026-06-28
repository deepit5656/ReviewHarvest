import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, Database, BarChart2, Settings, DownloadCloud } from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Scraper', path: '/scrape', icon: DownloadCloud },
  { name: 'Datasets', path: '/datasets', icon: Database },
  { name: 'Analytics', path: '/analytics', icon: BarChart2 },
  { name: 'Settings', path: '/settings', icon: Settings },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-surface/50 p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center font-bold text-white">RH</div>
          <span className="text-xl font-bold tracking-tight">ReviewHarvest</span>
        </div>
        
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname.startsWith(item.path)
            return (
              <Link
                key={item.name}
                to={item.path}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-gray-400 hover:text-white hover:bg-surfaceHover"
                )}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="mt-auto px-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="text-sm">
              <p className="font-medium truncate max-w-[120px]">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-400 truncate max-w-[120px]">{user?.email || 'admin'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-white/10 flex items-center justify-end px-8">
            <button onClick={handleLogout} className="px-4 py-2 text-sm bg-surfaceHover hover:bg-surface rounded-lg transition-colors">Logout</button>
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
