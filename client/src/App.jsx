
import './styles.css'
import { BrowserRouter } from 'react-router-dom'
import MainRouter from '../MainRouter.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MainRouter />
      </BrowserRouter>
    </AuthProvider>
    // <Router>
    //   <MainRouter />
    // </Router>
  )
}

export default App
