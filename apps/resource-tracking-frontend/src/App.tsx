import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';

import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router';
import { LoginPage } from './pages/LoginPage/LoginPage';
import Resource from './pages/ResourcePage/Resource';
import { Resources } from './pages/ResourcesPage/Resources';
import { Redirect } from 'frontend-utils';
import AppBarWrapper from './components/app/AppBarWrapper';
import AppDrawer from './components/app/AppDrawer';
import AppNavContainer from './components/app/AppNavContainer';
import DrawerContent from './components/app/DrawerContent';
import LoggedInGuard from './guards/LoggedInGuard';
import { AppContent, AppMain, AppShell } from './components/app/app-containers';
import { useViewModel } from '@panjoh/react-inversify-view-models';
import { AppViewModelToken } from './view-model-definitions';
import { SignUpPage } from './pages/SignUpPage/SignUpPage';
 
const drawerWidth = 200;

function useAppViewModel() {
  return useViewModel(AppViewModelToken);
}

function App() {
  const vm = useAppViewModel();

  if (vm == null) {
    return <></>
  }

  return (
    <BrowserRouter>
      <AppShell>
        <AppBarWrapper menuButtonClicked={vm.handleDrawerToggle} loggedIn={vm.loggedIn}/>
        <AppContent>
          <AppNavContainer width={drawerWidth} loggedIn={vm.loggedIn}> 
            <AppDrawer
              width={drawerWidth}
              mobileOpen={vm.mobileOpen && vm.loggedIn}
              onClose={vm.handleDrawerClose}
              onTransitionEnd={vm.handleDrawerTransitionEnd}>
                <DrawerContent onClick={vm.handleDrawerToggle} onLogout={() => vm.logout()}/>
            </AppDrawer>
          </AppNavContainer>
          <AppMain>
            <Routes>
              <Route path="/resources" element={<LoggedInGuard element={<Resources />} />} />
              <Route path='/resources/:id' element={<LoggedInGuard element={<Resource />} />} />
              <Route path="/" element={<Redirect path="/resources" />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/sign-up" element={<SignUpPage />}/>
            </Routes>
          </AppMain>
        </AppContent>
      </AppShell>
    </BrowserRouter>
  )
}

export default App
