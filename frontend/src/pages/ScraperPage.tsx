import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link2, Play, CheckCircle2, Loader2 } from 'lucide-react'

export default function ScraperPage() {
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<'idle' | 'scraping' | 'completed'>('idle')
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('')

  const handleScrape = () => {
    if (!url) return
    setStatus('scraping')
    setProgress(10)
    setStatusText('Connecting to source...')

    // Simulate scraping progress
    setTimeout(() => { setProgress(40); setStatusText('Fetching Pages...') }, 2000)
    setTimeout(() => { setProgress(70); setStatusText('Extracting Reviews...') }, 4000)
    setTimeout(() => { setProgress(90); setStatusText('Cleaning Data...') }, 6000)
    setTimeout(() => { setProgress(100); setStatusText('Saving Dataset...'); setStatus('completed') }, 8000)
  }

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">New Scraping Job</h1>
        <p className="text-gray-400">Enter a product URL from a supported e-commerce platform.</p>
      </div>

      <div className="glass p-8 rounded-2xl border border-white/10 shadow-xl">
        <div className="flex gap-4 mb-8">
          <div className="flex-1 relative">
            <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input 
              type="text" 
              placeholder="https://www.amazon.com/dp/B01..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-primary transition-colors text-white"
              disabled={status !== 'idle'}
            />
          </div>
          <button 
            onClick={handleScrape}
            disabled={status !== 'idle' || !url}
            className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
          >
            <Play size={18} />
            Start Scraper
          </button>
        </div>

        <AnimatePresence>
          {status !== 'idle' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4"
            >
              <div className="flex justify-between text-sm font-medium">
                <span className="text-primary flex items-center gap-2">
                  {status === 'scraping' ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  {statusText}
                </span>
                <span className="text-gray-400">{progress}%</span>
              </div>
              
              <div className="h-2 bg-surface rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-primary"
                  transition={{ duration: 0.5 }}
                />
              </div>

              {status === 'completed' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="pt-6 flex gap-4"
                >
                  <button className="flex-1 bg-surface hover:bg-surfaceHover border border-white/10 py-3 rounded-xl transition-colors">View Dataset</button>
                  <button className="flex-1 bg-secondary text-black font-medium py-3 rounded-xl transition-colors">Analyze in ReviewGuard</button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
