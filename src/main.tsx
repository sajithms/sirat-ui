import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Initialize MSW
async function enableMocking() {
  if (import.meta.env.DEV) {
    console.log('🔧 Starting MSW...');
    try {
      const { worker } = await import('./mocks/browser');
      
      await worker.start({
        onUnhandledRequest: 'bypass',
        serviceWorker: {
          url: '/mockServiceWorker.js',
        },
      });
      
      console.log('✅ MSW started successfully');
    } catch (error) {
      console.error('❌ MSW failed to start:', error);
    }
  }
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
