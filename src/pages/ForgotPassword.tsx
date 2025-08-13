import { useState } from 'react';
import { api } from '../lib/api';
import Card from '../componentes/Card';
import Button from '../componentes/Button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null); setErr(null); setLoading(true);
    try {
      await api.post('/auth/forgot', { email });
      setMsg('Se o e-mail existir, enviamos um link (mockado no log).');
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Falha ao solicitar redefinição.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <h1 className="text-2xl font-semibold mb-4">Esqueci minha senha</h1>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-sm">
            <span>E-mail</span>
            <input type="email" className="mt-1 w-full border rounded-md px-3 py-2"
                   value={email} onChange={e=>setEmail(e.target.value)} required />
          </label>
          {err && <p className="text-sm text-rose-600">{err}</p>}
          {msg && <p className="text-sm text-emerald-700">{msg}</p>}
          <Button disabled={loading} className="w-full">{loading ? 'Enviando...' : 'Enviar link'}</Button>
        </form>
      </Card>
    </div>
  );
}