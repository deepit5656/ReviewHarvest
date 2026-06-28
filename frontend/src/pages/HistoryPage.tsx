import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { datasetsApi } from '../api/datasets'
import { Loader2, Download, AlertCircle, Database } from 'lucide-react'

export default function HistoryPage() {
  const { data: datasets, isLoading, error } = useQuery({
    queryKey: ['datasets'],
    queryFn: datasetsApi.getAllDatasets
  })

  const [exporting, setExporting] = useState<string | null>(null)

  const handleExport = async (id: string, format: 'json' | 'csv') => {
    setExporting(id)
    try {
      const blob = await datasetsApi.exportDataset(id, format)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `dataset_${id}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Export failed', err)
    } finally {
      setExporting(null)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
  }

  if (error) {
    return <div className="text-red-500 flex items-center gap-2 p-12"><AlertCircle /> Failed to load datasets</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Datasets & History</h1>
      </div>

      <div className="glass rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-400 uppercase bg-surface">
              <tr>
                <th className="px-6 py-4">Dataset Name</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Reviews</th>
                <th className="px-6 py-4">Health Score</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {datasets?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No datasets found. Run a scraping job to get started.</p>
                  </td>
                </tr>
              ) : (
                datasets?.map((ds) => (
                  <tr key={ds.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">
                      <div className="truncate max-w-[200px]" title={ds.name}>{ds.name}</div>
                      <div className="text-xs text-gray-500 mt-1 truncate max-w-[200px]" title={ds.product_url}>{ds.product_url}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-400">{new Date(ds.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        ds.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' : 
                        ds.status === 'Failed' ? 'bg-red-500/10 text-red-500' : 
                        'bg-yellow-500/10 text-yellow-500'
                      }`}>
                        {ds.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">{ds.review_count}</td>
                    <td className="px-6 py-4">
                      {ds.status === 'Completed' && ds.quality_metrics ? (
                        <span className={`font-semibold ${ds.quality_metrics.health_score >= 90 ? 'text-emerald-500' : ds.quality_metrics.health_score >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>
                          {ds.quality_metrics.health_score}%
                        </span>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {ds.status === 'Completed' && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleExport(ds.id, 'csv')}
                            disabled={exporting === ds.id}
                            className="bg-surface hover:bg-surfaceHover text-white p-2 rounded-lg transition-colors border border-white/10"
                            title="Export CSV"
                          >
                            {exporting === ds.id ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
