import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { datasetsApi } from '../api/datasets'
import { Loader2 } from 'lucide-react'

export default function ReviewTable({ datasetId }: { datasetId?: string }) {
  const [page, setPage] = useState(1)
  const itemsPerPage = 10
  
  const { data, isLoading, error } = useQuery({
    queryKey: ['reviews', datasetId, page],
    queryFn: () => datasetsApi.getDatasetReviews(datasetId!, page, itemsPerPage),
    enabled: !!datasetId
  })

  if (!datasetId) {
    return <div className="w-full bg-surface/50 border border-white/5 rounded-2xl p-8 text-center text-gray-500">No dataset selected</div>
  }

  if (isLoading) {
    return <div className="w-full bg-surface/50 border border-white/5 rounded-2xl p-8 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
  }

  if (error) {
    return <div className="w-full bg-surface/50 border border-white/5 rounded-2xl p-8 text-center text-red-500">Failed to load reviews</div>
  }

  const reviews = data?.reviews || []
  const totalPages = data?.pages || 1
  const total = data?.total || 0

  return (
    <div className="w-full bg-surface/50 border border-white/5 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-400 uppercase bg-surface">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Rating</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Author</th>
              <th className="px-6 py-4">Verified</th>
            </tr>
          </thead>
          <tbody>
            {reviews.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">No reviews found</td></tr>
            ) : (
              reviews.map((review: any) => (
                <tr key={review.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium text-white truncate max-w-xs" title={review.review_text}>{review.review_title || 'No Title'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded bg-surface border ${review.rating >= 4 ? 'border-emerald-500/50 text-emerald-400' : review.rating <= 2 ? 'border-red-500/50 text-red-400' : 'border-yellow-500/50 text-yellow-400'}`}>
                      {review.rating} ★
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{review.review_date}</td>
                  <td className="px-6 py-4 text-gray-300">{review.reviewer_name}</td>
                  <td className="px-6 py-4">
                    {review.verified_purchase ? (
                      <span className="text-emerald-400 text-xs bg-emerald-400/10 px-2 py-1 rounded-full">Verified</span>
                    ) : (
                      <span className="text-gray-500 text-xs bg-surface px-2 py-1 rounded-full">Unverified</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Controls */}
      {reviews.length > 0 && (
        <div className="px-6 py-4 flex items-center justify-between border-t border-white/5 bg-surface/30">
          <span className="text-sm text-gray-400">
            Showing <span className="font-semibold text-white">{(page - 1) * itemsPerPage + 1}</span> to <span className="font-semibold text-white">{Math.min(page * itemsPerPage, total)}</span> of <span className="font-semibold text-white">{total}</span> Entries
          </span>
          <div className="flex gap-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded bg-surface hover:bg-surfaceHover disabled:opacity-50 transition-colors"
            >
              Prev
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 rounded bg-surface hover:bg-surfaceHover disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
