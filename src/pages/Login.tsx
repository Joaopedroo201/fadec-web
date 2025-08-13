import { useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../lib/api';
import { setToken } from '../lib/auth';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../componentes/Button';
import Card from '../componentes/Card';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation() as any;
  const from = location?.state?.from?.pathname || '/';

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, senha });
      const token = data?.access_token || data?.accessToken;
      if (!token) throw new Error('Token não retornado.');
      setToken(token);
      navigate(from, { replace: true });
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Falha no login.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto mt-16">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-semibold">Acessar</h1>
        <p className="text-slate-600">Entre para editar seu perfil.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <label className="block text-sm">
            <span className="text-slate-700">E-mail</span>
            <input className="mt-1 w-full border border-slate-300 rounded-md px-3 py-2 focus:ring-2 ring-indigo-500"
                   value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
          </label>
          <label className="block text-sm">
            <span className="text-slate-700">Senha</span>
            <input className="mt-1 w-full border border-slate-300 rounded-md px-3 py-2 focus:ring-2 ring-indigo-500"
                   value={senha} onChange={e=>setSenha(e.target.value)} type="password" required />
          </label>
          <p className="text-right text-sm mt-1">
            <a className="text-indigo-700 hover:underline" href="/forgot">Esqueci minha senha</a>
          </p>
          {err && <p className="text-sm text-rose-600">{err}</p>}
          <Button disabled={loading} className="w-full">{loading ? 'Entrando...' : 'Entrar'}</Button>
        </form>
      </Card>
    </div>
  );
}