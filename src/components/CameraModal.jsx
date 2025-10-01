import React, { useState, useRef } from 'react'
import { Camera, Upload, X, Loader2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Tesseract from 'tesseract.js'

export default function CameraModal({ onClose }) {
  const { addReceipt, categories, dispatch } = useApp()
  const [step, setStep] = useState('capture') // capture, processing, review
  const [capturedImage, setCapturedImage] = useState(null)
  const [extractedData, setExtractedData] = useState({})
  const [ocrProgress, setOcrProgress] = useState(0)
  const [formData, setFormData] = useState({
    merchantName: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    categoryId: '',
    notes: '',
  })
  const fileInputRef = useRef(null)

  const handleImageCapture = (file) => {
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      setCapturedImage(e.target.result)
      processImage(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  const processImage = async (imageDataUrl) => {
    setStep('processing')
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      const result = await Tesseract.recognize(
        imageDataUrl,
        'eng',
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setOcrProgress(Math.round(m.progress * 100))
            }
          }
        }
      )
      
      const text = result.data.text
      const confidence = result.data.confidence
      
      // Simple extraction logic (in production, this would be more sophisticated)
      const extractedInfo = extractReceiptInfo(text)
      
      setExtractedData({
        ...extractedInfo,
        ocrConfidence: confidence,
        rawOcrData: text,
      })
      
      setFormData({
        merchantName: extractedInfo.merchantName || '',
        amount: extractedInfo.amount || '',
        date: extractedInfo.date || new Date().toISOString().split('T')[0],
        categoryId: suggestCategory(extractedInfo.merchantName || ''),
        notes: '',
      })
      
      setStep('review')
    } catch (error) {
      console.error('OCR Error:', error)
      dispatch({ type: 'SET_ERROR', payload: 'Failed to process image. Please try again.' })
      setStep('capture')
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const extractReceiptInfo = (text) => {
    const lines = text.split('\n').filter(line => line.trim())
    let merchantName = ''
    let amount = 0
    let date = ''

    // Look for merchant name (usually first non-empty line)
    merchantName = lines[0]?.trim() || ''

    // Look for amounts (patterns like $X.XX or X.XX)
    const amountRegex = /\$?(\d+\.?\d{0,2})/g
    const amounts = []
    text.match(amountRegex)?.forEach(match => {
      const num = parseFloat(match.replace('$', ''))
      if (num > 0) amounts.push(num)
    })
    
    if (amounts.length > 0) {
      // Usually the largest amount is the total
      amount = Math.max(...amounts)
    }

    // Look for dates
    const dateRegex = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/
    const dateMatch = text.match(dateRegex)
    if (dateMatch) {
      const [, month, day, year] = dateMatch
      const fullYear = year.length === 2 ? `20${year}` : year
      date = `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
    }

    return { merchantName, amount, date }
  }

  const suggestCategory = (merchantName) => {
    const merchant = merchantName.toLowerCase()
    
    if (merchant.includes('uber') || merchant.includes('restaurant') || merchant.includes('cafe') || merchant.includes('food')) {
      return '1' // Meals
    }
    if (merchant.includes('gas') || merchant.includes('fuel') || merchant.includes('shell') || merchant.includes('exxon')) {
      return '6' // Fuel
    }
    if (merchant.includes('office') || merchant.includes('staples') || merchant.includes('depot')) {
      return '3' // Office Supplies
    }
    if (merchant.includes('hotel') || merchant.includes('airline') || merchant.includes('airport')) {
      return '2' // Travel
    }
    
    return categories[0]?.id || ''
  }

  const handleSave = () => {
    addReceipt({
      ...formData,
      ...extractedData,
      imageUrl: capturedImage,
      amount: parseFloat(formData.amount) || 0,
      taxDeductible: true,
    })
    
    dispatch({ type: 'COMPLETE_ONBOARDING' })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Add Receipt</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-surface-alt rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {step === 'capture' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-12 h-12 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">Capture Your Receipt</h3>
                <p className="text-text-muted mb-6">
                  Take a photo or upload an image of your receipt
                </p>
              </div>

              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleImageCapture(e.target.files[0])}
                  className="hidden"
                />
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full btn-primary py-4 flex items-center justify-center space-x-2"
                >
                  <Camera className="w-5 h-5" />
                  <span>Take Photo</span>
                </button>
                
                <button
                  onClick={() => {
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.accept = 'image/*'
                    input.onchange = (e) => handleImageCapture(e.target.files[0])
                    input.click()
                  }}
                  className="w-full btn-secondary py-4 flex items-center justify-center space-x-2"
                >
                  <Upload className="w-5 h-5" />
                  <span>Upload Image</span>
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Processing Receipt</h3>
              <p className="text-text-muted mb-4">
                Extracting details from your receipt...
              </p>
              <div className="w-full bg-border rounded-full h-2 mb-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
              <p className="text-sm text-text-muted">{ocrProgress}% complete</p>
            </div>
          )}

          {step === 'review' && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium mb-2">Review & Confirm</h3>
                <p className="text-text-muted">
                  Check the extracted details and make any corrections
                </p>
              </div>

              {capturedImage && (
                <div className="mb-6">
                  <img 
                    src={capturedImage} 
                    alt="Captured receipt"
                    className="w-full max-w-sm h-48 object-cover rounded border mx-auto"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Merchant Name</label>
                  <input
                    type="text"
                    value={formData.merchantName}
                    onChange={(e) => setFormData({ ...formData, merchantName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Enter merchant name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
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
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Add any additional notes..."
                />
              </div>

              {extractedData.ocrConfidence && (
                <div className="p-3 bg-surface-alt rounded-md">
                  <p className="text-sm text-text-muted">
                    OCR Confidence: {Math.round(extractedData.ocrConfidence)}%
                  </p>
                </div>
              )}

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep('capture')}
                  className="btn-secondary flex-1"
                >
                  Retake Photo
                </button>
                <button
                  onClick={handleSave}
                  className="btn-primary flex-1"
                  disabled={!formData.merchantName || !formData.amount}
                >
                  Save Receipt
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}