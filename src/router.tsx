import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import Catalog from './pages/Catalog';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import MyProfile from './pages/MyProfile';
import ProtectedRoute from './componentes/ProtectedRoute';
import Interesses from './pages/Interesses';
import Detalhe from './pages/Detalhe';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Catalog /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'forgot', element: <ForgotPassword /> },
      { path: 'reset', element: <ResetPassword /> }, // /reset?token=...
      { path: 'me', element: <ProtectedRoute><MyProfile /></ProtectedRoute> },
      { path: 'interesses', element: <ProtectedRoute><Interesses /></ProtectedRoute> },
      { path: 'detalhe/:tipo/:id', element: <Detalhe /> },
    ],
  },
]);
