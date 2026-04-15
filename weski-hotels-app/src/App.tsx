import React from 'react'
import NavBar from './components/navbar/nav-bar'
import SSEComponent from './components/sse-component'

const App: React.FC =() => {
  return (
    <div className='app'>
      <NavBar />
      <SSEComponent />
    </div>
  )
}

export default App
