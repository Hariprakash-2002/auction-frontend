import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
// import ErrorBoundary from './components/ErrorBoundary'


const client = new QueryClient();

createRoot(document.getElementById('root')).render(
  <StrictMode>
   
      <QueryClientProvider client={client}>
        <App />
      </QueryClientProvider>
    
  </StrictMode>,
)
