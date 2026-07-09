import './styles/index.css';
import { StrictMode } from 'react';
import { AppRouter } from './routes';
import { Provider } from 'react-redux';
import { createRoot } from 'react-dom/client';
import { store, persistor } from './app/store';
import { TooltipProvider } from '../@/components/ui/tooltip';
import { PersistGate } from 'redux-persist/integration/react';
import { LoaderStyles } from './components/FlightCommon/FlightLoader';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <TooltipProvider>
          <LoaderStyles />
          <AppRouter />
        </TooltipProvider>
      </PersistGate>
    </Provider>
  </StrictMode>,
);
