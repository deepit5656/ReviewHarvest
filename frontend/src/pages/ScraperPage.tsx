import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Play, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { datasetsApi } from '../api/datasets';
import type { Dataset } from '../api/datasets';

export default function ScraperPage() {
  const [url, setUrl] = useState('');
  const [activeDatasetId, setActiveDatasetId] = useState<string | null>(null);
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [error, setError] = useState('');

  const handleScrape = async () => {
    if (!url) return;
    setError('');
    setDataset(null);
    try {
      const res = await datasetsApi.startScraping(url);
      setActiveDatasetId(res.dataset_id);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to start scraping job');
    }
  };

  useEffect(() => {
    if (!activeDatasetId) return;

    const interval = setInterval(async () => {
      try {
        const ds = await datasetsApi.getDataset(activeDatasetId);
        setDataset(ds);
        
        if (ds.status === 'Completed' || ds.status === 'Failed' || ds.status === 'Cancelled') {
          clearInterval(interval);
          setActiveDatasetId(null);
        }
      } catch (err) {
        console.error("Failed to poll dataset status", err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [activeDatasetId]);

  const getProgress = (status: string) => {
    switch (status) {
      case 'Pending': return 10;
      case 'Running': return 40;
      case 'Cleaning': return 70;
      case 'Validating': return 85;
      case 'Saving': return 95;
      case 'Completed': return 100;
      case 'Failed': return 100;
      default: return 0;
    }
  };

  const statusText = dataset?.status || 'idle';
  const progress = getProgress(statusText);

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">New Scraping Job</h1>
        <p className="text-gray-400">Enter a product URL from a supported e-commerce platform.</p>
      </div>

      <div className="glass p-8 rounded-2xl border border-white/10 shadow-xl">
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl mb-6 flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="flex gap-4 mb-8">
          <div className="flex-1 relative">
            <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input 
              type="text" 
              placeholder="https://www.amazon.com/dp/B01..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-primary transition-colors text-white"
              disabled={!!activeDatasetId}
            />
          </div>
          <button 
            onClick={handleScrape}
            disabled={!!activeDatasetId || !url}
            className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
          >
            {activeDatasetId ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
            Start Scraper
          </button>
        </div>

        <AnimatePresence>
          {dataset && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4"
            >
              <div className="flex justify-between text-sm font-medium">
                <span className={`flex items-center gap-2 ${dataset.status === 'Failed' ? 'text-red-500' : 'text-primary'}`}>
                  {dataset.status === 'Completed' ? <CheckCircle2 size={16} /> : 
                   dataset.status === 'Failed' ? <AlertCircle size={16} /> : 
                   <Loader2 size={16} className="animate-spin" />}
                  {dataset.status}
                </span>
                <span className="text-gray-400">{progress}%</span>
              </div>
              
              <div className="h-2 bg-surface rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className={`h-full ${dataset.status === 'Failed' ? 'bg-red-500' : 'bg-primary'}`}
                  transition={{ duration: 0.5 }}
                />
              </div>

              {dataset.status === 'Completed' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="pt-6 flex gap-4"
                >
                  <button className="flex-1 bg-surface hover:bg-surfaceHover border border-white/10 py-3 rounded-xl transition-colors">
                    View Dataset ({dataset.review_count} Reviews)
                  </button>
                  <button className="flex-1 bg-secondary text-black font-medium py-3 rounded-xl transition-colors">
                    Analyze in ReviewGuard
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
