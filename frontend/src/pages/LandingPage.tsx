import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/20 blur-[120px]" />

      <header className="px-8 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center font-bold text-white">RH</div>
          <span className="text-xl font-bold tracking-tight">ReviewHarvest</span>
        </div>
        <nav className="flex gap-6 items-center text-sm font-medium">
          <a href="#features" className="text-gray-300 hover:text-white transition-colors">Features</a>
          <Link to="/login" className="text-gray-300 hover:text-white transition-colors">Log in</Link>
          <Link to="/dashboard" className="bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors">Get Started</Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl"
        >
          <h1 className="text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Intelligent Product Review Collection Platform
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            ReviewHarvest empowers data engineers to scrape, clean, and manage product reviews from top e-commerce sites seamlessly.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/dashboard" className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-full font-medium transition-all transform hover:scale-105">
              Start Scraping Now
            </Link>
            <a href="#features" className="glass hover:bg-surface px-8 py-4 rounded-full font-medium transition-all">
              View Features
            </a>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
