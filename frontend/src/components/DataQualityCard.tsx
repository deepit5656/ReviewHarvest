import { motion } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle, Copy } from 'lucide-react'

export default function DataQualityCard({ metrics }: any) {
  // Dummy fallback data if metrics is not provided yet
  const data = metrics || {
    health_score: 92,
    completeness_percent: 98,
    validity_percent: 100,
    duplicate_percent: 2,
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500'
    if (score >= 70) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="glass p-6 rounded-2xl flex flex-col h-full border border-white/10">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Activity className="text-primary" /> Dataset Health
        </h3>
        <span className={`text-3xl font-extrabold ${getScoreColor(data.health_score)}`}>
          {data.health_score}%
        </span>
      </div>

      <div className="space-y-4">
        <QualityRow 
          label="Completeness" 
          value={data.completeness_percent} 
          icon={<CheckCircle size={16} className="text-emerald-500" />} 
        />
        <QualityRow 
          label="Validity" 
          value={data.validity_percent} 
          icon={<CheckCircle size={16} className="text-emerald-500" />} 
        />
        <QualityRow 
          label="Duplicates" 
          value={data.duplicate_percent} 
          icon={data.duplicate_percent > 5 ? <AlertTriangle size={16} className="text-red-500" /> : <Copy size={16} className="text-yellow-500" />} 
          inverse
        />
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
