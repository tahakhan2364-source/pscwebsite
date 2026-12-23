import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { startEffects } from './effects'
import { applyTextSize, readTextSize } from './textSize'

applyTextSize(readTextSize())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

startEffects()
