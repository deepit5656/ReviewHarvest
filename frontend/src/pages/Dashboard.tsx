import { motion } from 'framer-motion'
import { Database, Star, ShoppingBag, TrendingUp, AlertCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import DataQualityCard from '../components/DataQualityCard'
import ReviewTable from '../components/ReviewTable'
import { useQuery } from '@tanstack/react-query'
import { datasetsApi } from '../api/datasets'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { data: datasets, isLoading, error } = useQuery({
    queryKey: ['datasets'],
    queryFn: datasetsApi.getAllDatasets
  });

  if (isLoading) {
    return <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-6 py-1"><div className="h-2 bg-surface rounded"></div></div></div>;
  }

  if (error) {
    return <div className="text-red-500 flex items-center gap-2"><AlertCircle /> Failed to load dashboard data</div>;
  }

  const validDatasets = datasets || [];
  const totalDatasets = validDatasets.length;
  const totalReviews = validDatasets.reduce((sum, ds) => sum + (ds.review_count || 0), 0);
  const avgRating = 4.2; // This would ideally come from a global aggregate endpoint
  const successRate = totalDatasets > 0 
    ? Math.round((validDatasets.filter(ds => ds.status === 'Completed').length / totalDatasets) * 100) 
    : 0;

  // Simple chart data based on recent datasets created (mocking days for now based on actual data if available, but let's aggregate by date)
  const recentDatasets = [...validDatasets].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);

  const chartData = validDatasets.slice(0, 7).map(ds => ({
    name: new Date(ds.created_at).toLocaleDateString(undefined, { weekday: 'short' }),
    reviews: ds.review_count || 0
  })).reverse();

  const latestDataset = recentDatasets.length > 0 ? recentDatasets[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <Link to="/scrape" className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          New Scrape
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Datasets" value={totalDatasets} icon={Database} color="text-blue-500" />
        <StatCard title="Total Reviews" value={totalReviews.toLocaleString()} icon={ShoppingBag} color="text-emerald-500" />
        <StatCard title="Average Rating" value={avgRating} icon={Star} color="text-yellow-500" />
        <StatCard title="Scraping Success" value={`${successRate}%`} icon={TrendingUp} color="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6 rounded-2xl">
          <h2 className="text-xl font-bold mb-6">Reviews Collected (Recent Datasets)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.length > 0 ? chartData : [{name: 'No data', reviews: 0}]}>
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
            {recentDatasets.length === 0 ? (
              <p className="text-gray-400 text-sm">No jobs yet.</p>
            ) : (
              recentDatasets.map((ds) => (
                <div key={ds.id} className="flex justify-between items-center border-b border-white/5 pb-4 last:border-0">
                  <div>
                    <p className="font-medium text-sm truncate max-w-[150px]">{ds.name}</p>
                    <p className="text-xs text-gray-400">{new Date(ds.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    ds.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' : 
                    ds.status === 'Failed' ? 'bg-red-500/10 text-red-500' : 
                    'bg-yellow-500/10 text-yellow-500'
                  }`}>
                    {ds.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <DataQualityCard dataset={latestDataset} />
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">Latest Dataset Preview</h2>
          <ReviewTable datasetId={latestDataset?.id} />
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
