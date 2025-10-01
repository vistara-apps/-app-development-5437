import React from 'react'
import { Camera, Search, BarChart3, Settings } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Header({ onOpenCamera }) {
  const { user, receipts } = useApp()

  return (
    <header className="bg-surface border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-primary">SnapTax</h1>
            <div className="hidden sm:block text-sm text-text-muted">
              {receipts.length} receipts this month
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenCamera}
              className="btn-primary flex items-center space-x-2"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">Add Receipt</span>
            </button>
            
            <div className="hidden sm:flex items-center space-x-1 text-sm text-text-muted">
              <span>{user.receiptQuota - receipts.length}</span>
              <span>left this month</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}