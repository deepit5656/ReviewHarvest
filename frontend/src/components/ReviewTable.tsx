import { useState } from 'react'

export default function ReviewTable({ reviews = [] }: any) {
  const [page, setPage] = useState(1)
  const itemsPerPage = 10
  
  // Fake dummy data for preview if none provided
  const data = reviews.length > 0 ? reviews : [
    { id: '1', title: 'Great Jacket', rating: 5, date: '2023-04-19', author: 'M. Burke', verified: true },
    { id: '2', title: 'Decent fit', rating: 4, date: '2023-04-27', author: 'Jake', verified: false },
    { id: '3', title: 'Terrible material', rating: 1, date: '2023-05-01', author: 'John D.', verified: true },
  ]

  const totalPages = Math.ceil(data.length / itemsPerPage)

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
            {data.slice((page - 1) * itemsPerPage, page * itemsPerPage).map((review: any) => (
              <tr key={review.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 font-medium text-white truncate max-w-xs">{review.title}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded bg-surface border ${review.rating >= 4 ? 'border-emerald-500/50 text-emerald-400' : review.rating <= 2 ? 'border-red-500/50 text-red-400' : 'border-yellow-500/50 text-yellow-400'}`}>
                    {review.rating} ★
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-400">{review.date}</td>
                <td className="px-6 py-4 text-gray-300">{review.author}</td>
                <td className="px-6 py-4">
                  {review.verified ? (
                    <span className="text-emerald-400 text-xs bg-emerald-400/10 px-2 py-1 rounded-full">Verified</span>
                  ) : (
                    <span className="text-gray-500 text-xs bg-surface px-2 py-1 rounded-full">Unverified</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Controls */}
      <div className="px-6 py-4 flex items-center justify-between border-t border-white/5 bg-surface/30">
        <span className="text-sm text-gray-400">
          Showing <span className="font-semibold text-white">{(page - 1) * itemsPerPage + 1}</span> to <span className="font-semibold text-white">{Math.min(page * itemsPerPage, data.length)}</span> of <span className="font-semibold text-white">{data.length}</span> Entries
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
    </div>
  )
}
