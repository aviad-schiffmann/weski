import React from 'react'
import NavBar from './components/navbar/nav-bar'
import SSEComponent from './components/sse-component'
import { useHotelSearch } from './hooks/useSSE'
import { ErrorBoundary } from './components/ErrorBoundary'

const App: React.FC = () => {
  const { hotels, isLoading, error, search } = useHotelSearch();

  return (
    <div className='app'>
      <NavBar onSearch={search} />
      <ErrorBoundary>
        <SSEComponent hotels={hotels} isLoading={isLoading} error={error} />
      </ErrorBoundary>
    </div>
  )
}

export default App
