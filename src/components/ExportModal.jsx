import React, { useState } from 'react'
import { Download, X, FileText, FileSpreadsheet, Calendar } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'

export default function ExportModal({ onClose }) {
  const { receipts, categories, getTotalSpending } = useApp()
  const [exportFormat, setExportFormat] = useState('csv')
  const [dateRange, setDateRange] = useState('lastMonth')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [customDateStart, setCustomDateStart] = useState('')
  const [customDateEnd, setCustomDateEnd] = useState('')
  const [isExporting, setIsExporting] = useState(false)

  const getDateRange = () => {
    const now = new Date()
    switch (dateRange) {
      case 'lastMonth':
        const lastMonth = subMonths(now, 1)
        return {
          start: startOfMonth(lastMonth),
          end: endOfMonth(lastMonth),
          label: format(lastMonth, 'MMMM yyyy')
        }
      case 'thisMonth':
        return {
          start: startOfMonth(now),
          end: endOfMonth(now),
          label: format(now, 'MMMM yyyy')
        }
      case 'custom':
        return {
          start: new Date(customDateStart),
          end: new Date(customDateEnd),
          label: `${customDateStart} to ${customDateEnd}`
        }
      default:
        return {
          start: startOfMonth(now),
          end: endOfMonth(now),
          label: format(now, 'MMMM yyyy')
        }
    }
  }

  const getFilteredReceipts = () => {
    const { start, end } = getDateRange()
    
    return receipts.filter(receipt => {
      const receiptDate = new Date(receipt.date)
      const dateMatch = receiptDate >= start && receiptDate <= end
      
      if (selectedCategories.length > 0) {
        return dateMatch && selectedCategories.includes(receipt.categoryId)
      }
      
      return dateMatch
    })
  }

  const generateCSV = (receipts) => {
    const headers = ['Date', 'Merchant', 'Amount', 'Category', 'Tax Code', 'Notes']
    const rows = receipts.map(receipt => {
      const category = categories.find(c => c.id === receipt.categoryId)
      return [
        receipt.date,
        receipt.merchantName,
        receipt.amount,
        category?.name || '',
        category?.taxCode || '',
        receipt.notes || ''
      ]
    })
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n')
    
    return csvContent
  }

  const generateReport = () => {
    const filteredReceipts = getFilteredReceipts()
    const { label } = getDateRange()
    
    if (exportFormat === 'csv') {
      const csvContent = generateCSV(filteredReceipts)
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `receipts-${label.replace(/\s+/g, '-').toLowerCase()}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
    
    // For PDF generation, you would use jsPDF here
    // This is a simplified implementation
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      generateReport()
      // Close modal after a brief delay to show success state
      setTimeout(() => {
        onClose()
      }, 1000)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const toggleCategory = (categoryId) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const filteredReceipts = getFilteredReceipts()
  const totalAmount = filteredReceipts.reduce((sum, receipt) => sum + receipt.amount, 0)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Export Receipts</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-surface-alt rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Export Format */}
            <div>
              <label className="block text-sm font-medium mb-3">Export Format</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setExportFormat('csv')}
                  className={`p-4 border rounded-lg text-left transition-colors ${
                    exportFormat === 'csv' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:bg-surface-alt'
                  }`}
                >
                  <FileSpreadsheet className="w-6 h-6 mb-2" />
                  <div className="font-medium">CSV File</div>
                  <div className="text-sm text-text-muted">For QuickBooks, Excel</div>
                </button>
                
                <button
                  onClick={() => setExportFormat('pdf')}
                  className={`p-4 border rounded-lg text-left transition-colors ${
                    exportFormat === 'pdf' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:bg-surface-alt'
                  }`}
                >
                  <FileText className="w-6 h-6 mb-2" />
                  <div className="font-medium">PDF Report</div>
                  <div className="text-sm text-text-muted">For accountants, tax filing</div>
                </button>
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium mb-3">Date Range</label>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => setDateRange('lastMonth')}
                    className={`p-3 border rounded-lg text-left transition-colors ${
                      dateRange === 'lastMonth' 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:bg-surface-alt'
                    }`}
                  >
                    <Calendar className="w-5 h-5 mb-1" />
                    <div className="font-medium">Last Month</div>
                    <div className="text-sm text-text-muted">
                      {format(subMonths(new Date(), 1), 'MMMM yyyy')}
                    </div>
                  </button>
                  
                  <button
                    onClick={() => setDateRange('thisMonth')}
                    className={`p-3 border rounded-lg text-left transition-colors ${
                      dateRange === 'thisMonth' 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:bg-surface-alt'
                    }`}
                  >
                    <Calendar className="w-5 h-5 mb-1" />
                    <div className="font-medium">This Month</div>
                    <div className="text-sm text-text-muted">
                      {format(new Date(), 'MMMM yyyy')}
                    </div>
                  </button>
                </div>
                
                <button
                  onClick={() => setDateRange('custom')}
                  className={`w-full p-3 border rounded-lg text-left transition-colors ${
                    dateRange === 'custom' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:bg-surface-alt'
                  }`}
                >
                  <Calendar className="w-5 h-5 mb-1" />
                  <div className="font-medium">Custom Range</div>
                </button>
                
                {dateRange === 'custom' && (
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Start Date</label>
                      <input
                        type="date"
                        value={customDateStart}
                        onChange={(e) => setCustomDateStart(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">End Date</label>
                      <input
                        type="date"
                        value={customDateEnd}
                        onChange={(e) => setCustomDateEnd(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium mb-3">
                Categories (optional)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => toggleCategory(category.id)}
                    className={`p-2 border rounded-md text-left text-sm transition-colors ${
                      selectedCategories.includes(category.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-surface-alt'
                    }`}
                  >
                    <span className="mr-2">{category.icon}</span>
                    {category.name}
                  </button>
                ))}
              </div>
              {selectedCategories.length === 0 && (
                <p className="text-sm text-text-muted mt-2">
                  All categories will be included
                </p>
              )}
            </div>

            {/* Preview */}
            <div className="p-4 bg-surface-alt rounded-lg">
              <h3 className="font-medium mb-2">Export Preview</h3>
              <div className="text-sm text-text-muted space-y-1">
                <p>Period: {getDateRange().label}</p>
                <p>Receipts: {filteredReceipts.length}</p>
                <p>Total Amount: ${totalAmount.toFixed(2)}</p>
                <p>Format: {exportFormat.toUpperCase()}</p>
              </div>
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={isExporting || filteredReceipts.length === 0}
              className="w-full btn-primary py-4 flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Download className="w-5 h-5" />
              <span>
                {isExporting ? 'Generating Export...' : 'Export Receipts'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}