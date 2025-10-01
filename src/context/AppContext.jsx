import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { format } from 'date-fns'

const AppContext = createContext()

const initialState = {
  user: {
    id: '1',
    email: 'demo@snaptax.com',
    name: 'Demo User',
    subscriptionTier: 'free',
    receiptQuota: 20,
    onboardingComplete: false,
  },
  receipts: [],
  categories: [
    { id: '1', name: 'Meals', taxCode: 'MEALS', color: 'bg-orange-100 text-orange-800', icon: '🍽️', isDefault: true },
    { id: '2', name: 'Travel', taxCode: 'TRAVEL', color: 'bg-blue-100 text-blue-800', icon: '✈️', isDefault: true },
    { id: '3', name: 'Office Supplies', taxCode: 'OFFICE', color: 'bg-green-100 text-green-800', icon: '📝', isDefault: true },
    { id: '4', name: 'Equipment', taxCode: 'EQUIPMENT', color: 'bg-purple-100 text-purple-800', icon: '💻', isDefault: true },
    { id: '5', name: 'Entertainment', taxCode: 'ENTERTAINMENT', color: 'bg-pink-100 text-pink-800', icon: '🎭', isDefault: true },
    { id: '6', name: 'Fuel', taxCode: 'FUEL', color: 'bg-yellow-100 text-yellow-800', icon: '⛽', isDefault: true },
  ],
  searchQuery: '',
  selectedCategory: null,
  loading: false,
  error: null,
}

function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_RECEIPT':
      return {
        ...state,
        receipts: [action.payload, ...state.receipts],
      }
    
    case 'UPDATE_RECEIPT':
      return {
        ...state,
        receipts: state.receipts.map(receipt =>
          receipt.id === action.payload.id ? action.payload : receipt
        ),
      }
    
    case 'DELETE_RECEIPT':
      return {
        ...state,
        receipts: state.receipts.filter(receipt => receipt.id !== action.payload),
      }
    
    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
      }
    
    case 'SET_SELECTED_CATEGORY':
      return {
        ...state,
        selectedCategory: action.payload,
      }
    
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      }
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      }
    
    case 'COMPLETE_ONBOARDING':
      return {
        ...state,
        user: {
          ...state.user,
          onboardingComplete: true,
        },
      }
    
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Load data from localStorage
  useEffect(() => {
    const savedReceipts = localStorage.getItem('snaptax-receipts')
    const savedUser = localStorage.getItem('snaptax-user')
    
    if (savedReceipts) {
      const receipts = JSON.parse(savedReceipts)
      receipts.forEach(receipt => {
        dispatch({ type: 'ADD_RECEIPT', payload: receipt })
      })
    }
    
    if (savedUser) {
      const user = JSON.parse(savedUser)
      dispatch({ type: 'COMPLETE_ONBOARDING' })
    }
  }, [])

  // Save to localStorage when receipts change
  useEffect(() => {
    localStorage.setItem('snaptax-receipts', JSON.stringify(state.receipts))
  }, [state.receipts])

  // Save user to localStorage when user changes
  useEffect(() => {
    localStorage.setItem('snaptax-user', JSON.stringify(state.user))
  }, [state.user])

  const addReceipt = (receiptData) => {
    const receipt = {
      id: Date.now().toString(),
      userId: state.user.id,
      ...receiptData,
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_RECEIPT', payload: receipt })
  }

  const updateReceipt = (receiptId, updates) => {
    const receipt = state.receipts.find(r => r.id === receiptId)
    if (receipt) {
      dispatch({ type: 'UPDATE_RECEIPT', payload: { ...receipt, ...updates } })
    }
  }

  const deleteReceipt = (receiptId) => {
    dispatch({ type: 'DELETE_RECEIPT', payload: receiptId })
  }

  const searchReceipts = (query) => {
    if (!query) return state.receipts
    
    const lowercaseQuery = query.toLowerCase()
    return state.receipts.filter(receipt => 
      receipt.merchantName?.toLowerCase().includes(lowercaseQuery) ||
      receipt.amount?.toString().includes(lowercaseQuery) ||
      receipt.notes?.toLowerCase().includes(lowercaseQuery) ||
      state.categories.find(cat => cat.id === receipt.categoryId)?.name.toLowerCase().includes(lowercaseQuery)
    )
  }

  const getReceiptsByCategory = (categoryId) => {
    return state.receipts.filter(receipt => receipt.categoryId === categoryId)
  }

  const getTotalSpending = (categoryId = null, dateRange = null) => {
    let receipts = state.receipts
    
    if (categoryId) {
      receipts = receipts.filter(r => r.categoryId === categoryId)
    }
    
    if (dateRange) {
      receipts = receipts.filter(r => {
        const receiptDate = new Date(r.date)
        return receiptDate >= dateRange.start && receiptDate <= dateRange.end
      })
    }
    
    return receipts.reduce((total, receipt) => total + (receipt.amount || 0), 0)
  }

  const value = {
    ...state,
    dispatch,
    addReceipt,
    updateReceipt,
    deleteReceipt,
    searchReceipts,
    getReceiptsByCategory,
    getTotalSpending,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}