import React from 'react'
import { X } from 'lucide-react'

export default function CategoryBadge({ category, size = 'default', onRemove, editable = false }) {
  if (!category) return null

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    default: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5',
  }

  return (
    <span className={`category-badge ${category.color} ${sizeClasses[size]} ${editable ? 'cursor-pointer hover:opacity-80' : ''}`}>
      <span className="mr-1">{category.icon}</span>
      <span>{category.name}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="ml-1 hover:bg-black/10 rounded-full p-0.5"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  )
}