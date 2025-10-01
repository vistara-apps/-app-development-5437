import React, { useState } from 'react'
import { Edit3, Trash2, Calendar, DollarSign } from 'lucide-react'
import { useApp } from '../context/AppContext'
import CategoryBadge from './CategoryBadge'
import { format } from 'date-fns'

export default function ReceiptCard({ receipt, compact = false }) {
  const { categories, updateReceipt, deleteReceipt } = useApp()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    merchantName: receipt.merchantName || '',
    amount: receipt.amount || '',
    categoryId: receipt.categoryId || '',
    notes: receipt.notes || '',
  })

  const category = categories.find(c => c.id === receipt.categoryId)

  const handleSave = () => {
    updateReceipt(receipt.id, {
      ...editData,
      amount: parseFloat(editData.amount) || 0,
    })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditData({
      merchantName: receipt.merchantName || '',
      amount: receipt.amount || '',
      categoryId: receipt.categoryId || '',
      notes: receipt.notes || '',
    })
    setIsEditing(false)
  }

  if (compact) {
    return (
      <div className="receipt-card">
        <div className="flex items-center space-x-4">
          {receipt.imageUrl && (
            <img 
              src={receipt.imageUrl} 
              alt="Receipt"
              className="w-12 h-12 object-cover rounded"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="font-medium truncate">{receipt.merchantName}</h4>
              <span className="font-semibold">${receipt.amount?.toFixed(2)}</span>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-sm text-text-muted">
                {format(new Date(receipt.date), 'MMM dd')}
              </span>
              {category && <CategoryBadge category={category} size="sm" />}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="receipt-card">
      {isEditing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Merchant</label>
              <input
                type="text"
                value={editData.merchantName}
                onChange={(e) => setEditData({ ...editData, merchantName: e.target.value })}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Amount</label>
              <input
                type="number"
                step="0.01"
                value={editData.amount}
                onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={editData.categoryId}
              onChange={(e) => setEditData({ ...editData, categoryId: e.target.value })}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={editData.notes}
              onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Add notes..."
            />
          </div>
          
          <div className="flex space-x-2">
            <button onClick={handleSave} className="btn-primary">
              Save
            </button>
            <button onClick={handleCancel} className="btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h3 className="text-lg font-semibold">{receipt.merchantName}</h3>
                {category && <CategoryBadge category={category} />}
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-text-muted">
                <div className="flex items-center space-x-1">
                  <DollarSign className="w-4 h-4" />
                  <span className="font-semibold text-text">${receipt.amount?.toFixed(2)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(receipt.date), 'MMM dd, yyyy')}</span>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-2 ml-4">
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-text-muted hover:text-primary transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => deleteReceipt(receipt.id)}
                className="p-2 text-text-muted hover:text-error transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {receipt.imageUrl && (
            <div className="mb-3">
              <img 
                src={receipt.imageUrl} 
                alt="Receipt"
                className="w-full max-w-sm h-48 object-cover rounded border"
              />
            </div>
          )}
          
          {receipt.notes && (
            <p className="text-sm text-text-muted mt-2 p-3 bg-surface-alt rounded">
              {receipt.notes}
            </p>
          )}
          
          {receipt.ocrConfidence && (
            <div className="mt-2 text-xs text-text-muted">
              OCR Confidence: {Math.round(receipt.ocrConfidence)}%
            </div>
          )}
        </div>
      )}
    </div>
  )
}