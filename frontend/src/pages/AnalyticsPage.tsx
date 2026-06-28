import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { datasetsApi } from '../api/datasets'
import { analyticsApi } from '../api/analytics'
import { Loader2, AlertCircle } from 'lucide-react'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function AnalyticsPage() {
  const [selectedDataset, setSelectedDataset] = useState<string>('')

  const { data: datasets } = useQuery({
    queryKey: ['datasets'],
    queryFn: datasetsApi.getAllDatasets
  })

  // Auto-select first dataset if none selected
  if (datasets && datasets.length > 0 && !selectedDataset) {
    setSelectedDataset(datasets[0].id)
  }

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['analytics_summary', selectedDataset],
    queryFn: () => analyticsApi.getSummary(selectedDataset),
    enabled: !!selectedDataset
  })

  const { data: distribution } = useQuery({
    queryKey: ['analytics_distribution', selectedDataset],
    queryFn: () => analyticsApi.getRatingDistribution(selectedDataset),
    enabled: !!selectedDataset
  })

  const { data: timeline } = useQuery({
    queryKey: ['analytics_timeline', selectedDataset],
    queryFn: () => analyticsApi.getTimeline(selectedDataset),
    enabled: !!selectedDataset
  })

  const { data: words } = useQuery({
    queryKey: ['analytics_words', selectedDataset],
    queryFn: () => analyticsApi.getWordFrequency(selectedDataset),
    enabled: !!selectedDataset
  })

  if (!datasets || datasets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <div className="bg-surface p-8 rounded-2xl max-w-md">
          <AlertCircle className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Datasets Available</h2>
          <p className="text-gray-400 mb-6">Run a scraping job to generate analytics.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <select 
          value={selectedDataset} 
          onChange={(e) => setSelectedDataset(e.target.value)}
          className="bg-surface border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-primary"
        >
          <option value="" disabled>Select Dataset</option>
          {datasets.map(ds => (
            <option key={ds.id} value={ds.id}>{ds.name}</option>
          ))}
        </select>
      </div>

      {loadingSummary ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-2xl">
              <p className="text-sm text-gray-400 mb-1">Average Rating</p>
              <p className="text-3xl font-bold text-yellow-500">{summary?.avg_rating?.toFixed(2) || '0.0'}</p>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-2xl">
              <p className="text-sm text-gray-400 mb-1">Total Reviews</p>
              <p className="text-3xl font-bold text-emerald-500">{summary?.total_reviews || 0}</p>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-2xl">
              <p className="text-sm text-gray-400 mb-1">Verified Purchases</p>
              <p className="text-3xl font-bold text-blue-500">{summary?.verified_count || 0}</p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-2xl">
              <h2 className="text-xl font-bold mb-6">Rating Distribution</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {(distribution || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{backgroundColor: '#171717', borderColor: '#333'}} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass p-6 rounded-2xl">
              <h2 className="text-xl font-bold mb-6">Review Timeline</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeline || []}>
                    <XAxis dataKey="date" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#171717', borderColor: '#333'}} />
                    <Bar dataKey="reviews" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          
          <div className="glass p-6 rounded-2xl">
              <h2 className="text-xl font-bold mb-6">Top Word Frequencies</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={words || []} layout="vertical">
                    <XAxis type="number" stroke="#6b7280" />
                    <YAxis type="category" dataKey="word" stroke="#6b7280" width={100} />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#171717', borderColor: '#333'}} />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
        </>
      )}
    </div>
  )
}
