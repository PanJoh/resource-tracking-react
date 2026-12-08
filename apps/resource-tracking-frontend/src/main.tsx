import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { httpClient, HttpClientProvider } from './http/index.ts'
import { ThemeProvider } from './theming/ThemeProvider.tsx';
import { initialize, store as jotaiStore } from 'jotai-state';
import { Provider as JotaiProvider } from 'jotai';
import { Container } from 'inversify';
import { DiContainerProvider } from '@panjoh/react-inversify-view-models';
import { initializeLoginPageViewModel } from './pages/LoginPage/LoginPageViewModel.ts';
import { initializeResourceViewModel } from './pages/ResourcePage/resource-view-model.ts';
import { initializeResourcesViewModel } from './pages/ResourcesPage/ResourcesViewModel.ts';
import { initializeAppViewModel } from './components/app/AppViewModel.ts';
import { initializeCreateResourceDialogViewModel } from './components/resource/CreateResourceDialogViewModel.ts';
import { initializeUserService } from './services/user.service.ts';
import { initializeResourceServiceForContainer } from './services/resource.service.ts';
import { initializeResourcesServiceForContainer } from './services/resources.service.ts';

const container = new Container();

initializeLoginPageViewModel(container);
initializeResourceViewModel(container);
initializeResourcesViewModel(container);
initializeAppViewModel(container);
initializeCreateResourceDialogViewModel(container);
initializeUserService(container);
initializeResourceServiceForContainer(container);
initializeResourcesServiceForContainer(container);

initialize(jotaiStore, httpClient);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <JotaiProvider store={jotaiStore}>
      <HttpClientProvider value={httpClient}>
        <DiContainerProvider value={container}>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </DiContainerProvider>
      </HttpClientProvider>
    </JotaiProvider>
  </StrictMode>,
)
