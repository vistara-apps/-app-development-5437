import React, { useState } from 'react'
import { Search, Download, Plus, TrendingUp } from 'lucide-react'
import { useApp } from '../context/AppContext'
import ReceiptCard from './ReceiptCard'
import CategoryBadge from './CategoryBadge'
import { format, startOfMonth, endOfMonth } from 'date-fns'

export default function Dashboard({ onOpenSearch, onOpenExport }) {
  const { receipts, categories, user, getTotalSpending } = useApp()
  const [selectedCategory, setSelectedCategory] = useState(null)

  const currentMonth = new Date()
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  
  const monthlyTotal = getTotalSpending(null, { start: monthStart, end: monthEnd })
  
  const filteredReceipts = selectedCategory 
    ? receipts.filter(r => r.categoryId === selectedCategory)
    : receipts

  const categoryStats = categories.map(category => ({
    ...category,
    count: receipts.filter(r => r.categoryId === category.id).length,
    total: getTotalSpending(category.id, { start: monthStart, end: monthEnd })
  }))

  if (!user.onboardingComplete && receipts.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Plus className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold mb-4">Welcome to SnapTax!</h2>
          <p className="text-text-muted mb-8">
            Start by capturing your first receipt. I'll learn your preferences and auto-categorize future receipts.
          </p>
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2 text-sm text-text-muted">
              <span className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs">1</span>
              <span>Snap a photo of your receipt</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-sm text-text-muted">
              <span className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs">2</span>
              <span>Confirm the extracted details</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-sm text-text-muted">
              <span className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs">3</span>
              <span>Choose a category</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onOpenSearch}
          className="btn-secondary flex items-center justify-center space-x-2 flex-1"
        >
          <Search className="w-4 h-4" />
          <span>Search receipts...</span>
        </button>
        
        <button
          onClick={onOpenExport}
          className="btn-primary flex items-center justify-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>

      {/* Monthly Summary */}
      <div className="bg-surface rounded-lg p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            {format(currentMonth, 'MMMM yyyy')} Summary
          </h2>
          <div className="flex items-center space-x-2 text-primary">
            <TrendingUp className="w-5 h-5" />
            <span className="text-2xl font-bold">${monthlyTotal.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categoryStats.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(
                selectedCategory === category.id ? null : category.id
              )}
              className={`p-3 rounded-md text-left transition-colors ${
                selectedCategory === category.id 
                  ? 'bg-primary/10 border-2 border-primary' 
                  : 'bg-surface-alt hover:bg-border'
              }`}
            >
              <div className="text-lg mb-1">{category.icon}</div>
              <div className="text-sm font-medium">{category.name}</div>
              <div className="text-xs text-text-muted">{category.count} receipts</div>
              <div className="text-sm font-semibold">${category.total.toFixed(2)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      {selectedCategory && (
        <div className="flex items-center space-x-4">
          <span className="text-sm text-text-muted">Filtered by:</span>
          <CategoryBadge 
            category={categories.find(c => c.id === selectedCategory)}
            onRemove={() => setSelectedCategory(null)}
          />
        </div>
      )}

      {/* Receipts List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">
          Recent Receipts ({filteredReceipts.length})
        </h3>
        
        {filteredReceipts.length === 0 ? (
          <div className="text-center py-8 text-text-muted">
            {selectedCategory ? 'No receipts in this category' : 'No receipts yet'}
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredReceipts.map(receipt => (
              <ReceiptCard key={receipt.id} receipt={receipt} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}