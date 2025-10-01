import React, { useState, useEffect } from 'react'
import { AppProvider } from './context/AppContext'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import CameraModal from './components/CameraModal'
import ExportModal from './components/ExportModal'
import SearchModal from './components/SearchModal'

function App() {
  const [activeModal, setActiveModal] = useState(null)

  return (
    <AppProvider>
      <div className="min-h-screen bg-bg">
        <Header onOpenCamera={() => setActiveModal('camera')} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Dashboard 
            onOpenSearch={() => setActiveModal('search')}
            onOpenExport={() => setActiveModal('export')}
          />
        </main>

        {activeModal === 'camera' && (
          <CameraModal onClose={() => setActiveModal(null)} />
        )}
        
        {activeModal === 'search' && (
          <SearchModal onClose={() => setActiveModal(null)} />
        )}
        
        {activeModal === 'export' && (
          <ExportModal onClose={() => setActiveModal(null)} />
        )}
      </div>
    </AppProvider>
  )
}

export default App