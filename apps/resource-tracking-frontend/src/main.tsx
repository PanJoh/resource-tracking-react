import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { httpClient, HttpClientProvider } from './http/index.ts'
import { ThemeProvider } from './theming/ThemeProvider.tsx';
import { jotaiStore } from 'jotai-state';
import { Provider as JotaiProvider } from 'jotai';
import { container, initialize } from './initialization';
import { DiContainerProvider } from '@panjoh/react-inversify-view-models';
import { initializeLoginPageViewModel } from './pages/LoginPage/LoginPageViewModel.ts';
import { initializeResourceViewModel } from './pages/ResourcePage/ResourceViewModel.ts';
import { initializeResourcesViewModel } from './pages/ResourcesPage/ResourcesViewModel.ts';
import { initializeAppViewModel } from './components/app/AppViewModel.ts';
import { initializeCreateResourceDialogViewModel } from './components/resource/CreateResourceDialogViewModel.ts';
import { initializeConfirmDeleteResourceDialogViewModel } from './components/resource/ConfirmDeleteResourceDialogVieModel.tsx';
import { initializeSignUpViewModel } from './pages/SignUpPage/SignUpViewModel.ts';
import { initializeLoggedInGuardViewModel } from './guards/LoggedInGuardViewModel.ts';

initializeLoginPageViewModel(container);
initializeResourceViewModel(container);
initializeResourcesViewModel(container);
initializeAppViewModel(container);
initializeCreateResourceDialogViewModel(container);
initializeConfirmDeleteResourceDialogViewModel(container);
initializeSignUpViewModel(container);
initializeLoggedInGuardViewModel(container);

initialize();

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
