import { motion } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle, Copy, AlertCircle, EyeOff } from 'lucide-react'
import type { Dataset } from '../api/datasets'

interface DataQualityCardProps {
  dataset?: Dataset | null;
}

export default function DataQualityCard({ dataset }: DataQualityCardProps) {
  if (!dataset) {
    return (
      <div className="glass p-6 rounded-2xl flex flex-col h-full border border-white/10 items-center justify-center text-gray-400">
        <Activity size={32} className="mb-4 opacity-50" />
        <p>No dataset selected or available.</p>
      </div>
    );
  }

  const metrics = dataset.quality_metrics || {
    health_score: 0,
    completeness_percent: 0,
    validity_percent: 0,
    duplicate_percent: 0,
    consistency_percent: 0,
    missing_fields_count: 0,
    empty_reviews_count: 0
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500'
    if (score >= 70) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="glass p-6 rounded-2xl flex flex-col h-full border border-white/10 overflow-y-auto max-h-[500px]">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Activity className="text-primary" /> Dataset Health
        </h3>
        <span className={`text-3xl font-extrabold ${getScoreColor(metrics.health_score)}`}>
          {metrics.health_score}%
        </span>
      </div>

      <div className="space-y-4">
        <QualityRow 
          label="Completeness" 
          value={metrics.completeness_percent} 
          icon={<CheckCircle size={16} className="text-emerald-500" />} 
        />
        <QualityRow 
          label="Validity" 
          value={metrics.validity_percent} 
          icon={<CheckCircle size={16} className="text-emerald-500" />} 
        />
        <QualityRow 
          label="Consistency" 
          value={metrics.consistency_percent || 0} 
          icon={<CheckCircle size={16} className="text-emerald-500" />} 
        />
        <QualityRow 
          label="Duplicates" 
          value={metrics.duplicate_percent} 
          icon={metrics.duplicate_percent > 5 ? <AlertTriangle size={16} className="text-red-500" /> : <Copy size={16} className="text-yellow-500" />} 
          inverse
        />
      </div>

      <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
        <h4 className="text-sm font-medium text-gray-400 mb-3">Anomaly Detection</h4>
        
        <div className="flex justify-between items-center text-sm">
          <span className="flex items-center gap-2 text-gray-300">
            <AlertCircle size={16} className="text-red-400" /> Missing Fields
          </span>
          <span className="font-medium text-white">{metrics.missing_fields_count}</span>
        </div>
        
        <div className="flex justify-between items-center text-sm">
          <span className="flex items-center gap-2 text-gray-300">
            <EyeOff size={16} className="text-yellow-400" /> Empty Reviews
          </span>
          <span className="font-medium text-white">{metrics.empty_reviews_count || 0}</span>
        </div>
      </div>
    </div>
  )
}

function QualityRow({ label, value, icon, inverse = false }: any) {
  const getProgressColor = () => {
    if (inverse) {
      return value > 10 ? 'bg-red-500' : 'bg-yellow-500'
    }
    return value >= 90 ? 'bg-emerald-500' : 'bg-yellow-500'
  }

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="flex items-center gap-2 text-gray-300">{icon} {label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <div className="h-1.5 w-full bg-surface rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1 }}
          className={`h-full ${getProgressColor()}`}
        />
      </div>
    </div>
  )
}
