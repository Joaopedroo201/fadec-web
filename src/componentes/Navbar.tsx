import { Link, useNavigate } from 'react-router-dom';
import { clearToken, getToken } from '../lib/auth';
import { decodeJwt } from '../lib/jwt';

export default function Navbar() {
  const navigate = useNavigate();
  const token = getToken();
  const tipo = token ? decodeJwt(token)?.tipo : undefined;

  const logout = () => { clearToken(); navigate('/login'); };

  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-white/70 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white grid place-items-center font-bold">MC</div>
          <span className="font-semibold tracking-tight">Maringá Conecta</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link to="/" className="text-sm text-slate-700 hover:text-indigo-700">Catálogo</Link>
          {token ? (
            <>
              <Link to="/me" className="text-sm text-slate-700 hover:text-indigo-700">
                Meu perfil {tipo ? `(${tipo})` : ''}
              </Link>
              <Link to="/interesses" className="text-sm text-slate-700 hover:underline">Interesses</Link>
              <button onClick={logout}
                className="text-sm px-3 py-1 rounded-md border border-slate-300 hover:bg-slate-100">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm px-3 py-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">
                Entrar
              </Link>
              <Link to="/register" className="text-sm px-3 py-1 rounded-md border border-indigo-600 text-indigo-700 hover:bg-indigo-50">
                Cadastre-se
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}