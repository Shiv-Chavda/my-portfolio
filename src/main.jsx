import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/bangers';
import '@fontsource/permanent-marker';
import '@fontsource-variable/space-grotesk';
import './index.css';
import App from './App.jsx';
import FxProvider from './fx/FxProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FxProvider>
      <App />
    </FxProvider>
  </StrictMode>,
);
