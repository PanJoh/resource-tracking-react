import './App.css'
import { Provider } from 'react-redux';
import { store } from './store'
import Home from './Home';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Login } from './Login';
import Test from './Test';
import Resource from './Resource';

function App() {

  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path='/resources/:id' element={<Resource />} />
          <Route path="/test" element={<Test />} />
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  )
}

export default App
