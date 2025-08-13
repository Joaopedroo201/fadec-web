import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../lib/api';
import Card from '../componentes/Card';
import Button from '../componentes/Button';

export default function ResetPassword() {
  const [sp] = useSearchParams();
  const token = sp.get('token') || '';
  const [senha, setSenha] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null); setErr(null); setLoading(true);
    try {
      await api.post('/auth/reset', { token, novaSenha: senha });
      setMsg('Senha alterada! Faça login.');
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Falha ao redefinir.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <h1 className="text-2xl font-semibold mb-4">Redefinir senha</h1>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-sm">
            <span>Nova senha</span>
            <input type="password" className="mt-1 w-full border rounded-md px-3 py-2"
                   value={senha} onChange={e=>setSenha(e.target.value)} minLength={6} required />
          </label>
          {err && <p className="text-sm text-rose-600">{err}</p>}
          {msg && <p className="text-sm text-emerald-700">{msg}</p>}
          <Button disabled={loading} className="w-full">{loading ? 'Enviando...' : 'Salvar nova senha'}</Button>
        </form>
      </Card>
    </div>
  );
}