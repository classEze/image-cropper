import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './assets/css/style.css'
import './index.css'
import UploadImageDialog from './pages/UploadImageDialog'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
   <UploadImageDialog />
  </StrictMode>
)
