import { motion } from 'framer-motion'
import { Database, Star, ShoppingBag, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import DataQualityCard from '../components/DataQualityCard'
import ReviewTable from '../components/ReviewTable'

const dummyChartData = [
  { name: 'Mon', reviews: 400 },
  { name: 'Tue', reviews: 300 },
  { name: 'Wed', reviews: 550 },
  { name: 'Thu', reviews: 200 },
  { name: 'Fri', reviews: 700 },
  { name: 'Sat', reviews: 900 },
  { name: 'Sun', reviews: 850 },
]

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Datasets" value="12" icon={Database} color="text-blue-500" />
        <StatCard title="Total Reviews" value="14,239" icon={ShoppingBag} color="text-emerald-500" />
        <StatCard title="Average Rating" value="4.2" icon={Star} color="text-yellow-500" />
        <StatCard title="Scraping Success" value="98%" icon={TrendingUp} color="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6 rounded-2xl">
          <h2 className="text-xl font-bold mb-6">Reviews Collected (Last 7 Days)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dummyChartData}>
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#171717', borderColor: '#333'}} />
                <Bar dataKey="reviews" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl flex flex-col">
          <h2 className="text-xl font-bold mb-6">Recent Jobs</h2>
          <div className="flex-1 space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex justify-between items-center border-b border-white/5 pb-4 last:border-0">
                <div>
                  <p className="font-medium text-sm">Amazon Product Review</p>
                  <p className="text-xs text-gray-400">2 mins ago</p>
                </div>
                <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-xs rounded-full">Completed</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <DataQualityCard />
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">Latest Dataset Preview</h2>
          <ReviewTable />
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass p-6 rounded-2xl flex items-start justify-between"
    >
      <div>
        <p className="text-sm text-gray-400 font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      <div className={`p-3 bg-surface rounded-xl ${color}`}>
        <Icon size={24} />
      </div>
    </motion.div>
  )
}
