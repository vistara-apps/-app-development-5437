import React, { useState, useEffect } from 'react'
import { Search, X, Filter } from 'lucide-react'
import { useApp } from '../context/AppContext'
import ReceiptCard from './ReceiptCard'
import CategoryBadge from './CategoryBadge'

export default function SearchModal({ onClose }) {
  const { searchReceipts, categories } = useApp()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [suggestions, setSuggestions] = useState([])

  useEffect(() => {
    if (query.length > 0) {
      const searchResults = searchReceipts(query)
      const filteredResults = selectedCategory 
        ? searchResults.filter(r => r.categoryId === selectedCategory)
        : searchResults
      setResults(filteredResults)
    } else {
      setResults([])
    }
  }, [query, selectedCategory])

  const handleSearch = (searchTerm) => {
    setQuery(searchTerm)
  }

  const quickSearches = [
    'Starbucks',
    'Uber',
    'Last month',
    'Over $50',
    'Gas station',
    'Restaurant',
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Search Receipts</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-surface-alt rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              placeholder="Search by merchant, amount, or type 'coffee last month'..."
              autoFocus
            />
          </div>

          {query.length === 0 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-2">Quick Searches</h3>
                <div className="flex flex-wrap gap-2">
                  {quickSearches.map(suggestion => (
                    <button
                      key={suggestion}
                      onClick={() => handleSearch(suggestion)}
                      className="px-3 py-1 bg-surface-alt hover:bg-border rounded-md text-sm transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium mb-2">Filter by Category</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(
                        selectedCategory === category.id ? null : category.id
                      )}
                      className={`transition-all ${
                        selectedCategory === category.id
                          ? 'ring-2 ring-primary'
                          : ''
                      }`}
                    >
                      <CategoryBadge 
                        category={category} 
                        size="sm"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedCategory && (
            <div className="flex items-center space-x-2 mt-4">
              <Filter className="w-4 h-4 text-text-muted" />
              <span className="text-sm text-text-muted">Filtered by:</span>
              <CategoryBadge 
                category={categories.find(c => c.id === selectedCategory)}
                onRemove={() => setSelectedCategory(null)}
                size="sm"
              />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {query.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">
                  Search Results ({results.length})
                </h3>
              </div>

              {results.length === 0 ? (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-text-muted mx-auto mb-4" />
                  <p className="text-text-muted">
                    No receipts found matching "{query}"
                  </p>
                  <p className="text-sm text-text-muted mt-2">
                    Try searching for merchant names, amounts, or categories
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map(receipt => (
                    <ReceiptCard key={receipt.id} receipt={receipt} compact />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Search className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Start Searching</h3>
              <p className="text-text-muted">
                Type to search through your receipts or use the suggestions above
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}