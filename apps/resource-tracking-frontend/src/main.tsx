import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { httpClient, HttpClientProvider } from './http/index.ts'
import { ThemeProvider } from './theming/ThemeProvider.tsx';
import { initialize, store as jotaiStore, userAtomFacade } from 'jotai-state';
import { Provider as JotaiProvider } from 'jotai';
import { Container } from 'inversify';
import { DiContainerProvider } from '@panjoh/react-inversify-view-models';
import { initializeLoginPageViewModel } from './pages/LoginPage/LoginPageViewModel.ts';
import { initializeResourceViewModel } from './pages/ResourcePage/ResourceViewModel.ts';
import { initializeResourcesViewModel } from './pages/ResourcesPage/ResourcesViewModel.ts';
import { initializeAppViewModel } from './components/app/AppViewModel.ts';
import { initializeCreateResourceDialogViewModel } from './components/resource/CreateResourceDialogViewModel.ts';
import { initializeUserService } from './services/user.service.ts';
import { initializeResourceService } from './services/resource.service.ts';
import { initializeResourcesService } from './services/resources.service.ts';
import { createHttpAccess } from 'axios-http-access';
import { AxiosError } from 'axios';
import { initializeConfirmDeleteResourceDialogViewModel } from './components/resource/ConfirmDeleteResourceDialogVieModel.tsx';
import { initializeSignUpViewModel } from './pages/SignUpPage/SignUpViewModel.ts';
//import { loadEnv } from 'vite';

//console.log(await loadEnv('development', process.cwd(), ['VITE_']));

const container = new Container();

const doRequestService = createHttpAccess(httpClient, err => {
  if (err instanceof AxiosError && err.status == 401) {
    jotaiStore.set(userAtomFacade.logoutAtom);
  }
});

initializeLoginPageViewModel(container);
initializeResourceViewModel(container);
initializeResourcesViewModel(container);
initializeAppViewModel(container);
initializeCreateResourceDialogViewModel(container);
initializeConfirmDeleteResourceDialogViewModel(container);
initializeSignUpViewModel(container);
initializeUserService(container);
initializeResourceService(container);
initializeResourcesService(container);
initialize(jotaiStore, doRequestService);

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
