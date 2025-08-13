import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Button from './Button';
import { useNavigate } from 'react-router-dom';

type Props = {
  toTipo: 'empresa'|'startup'|'universidade';
  toId: string;
  className?: string;
};

export default function InterestButton({ toTipo, toId, className }: Props) {
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [exists, setExists] = useState<{ exists: boolean; id?: string; status?: 'pendente'|'aceito'|'recusado' }>({ exists: false });
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState<string| null>(null);
  const navigate = useNavigate();

  async function check() {
    try {
      setChecking(true);
      const { data } = await api.get('/interesses/check', { params: { to_tipo: toTipo, to_id: toId } });
      setExists(data || { exists: false });
    } catch (e:any) {
      // silencia erros de checagem (pode acontecer se não autenticado)
      setExists({ exists: false });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => { check(); /* eslint-disable-next-line */ }, [toTipo, toId]);

  async function send() {
    try {
      setLoading(true); setErr(null);
      await api.post('/interesses', { to_tipo: toTipo, to_id: toId });
      setOk(true);
      setExists({ exists: true, status: 'pendente' });
      setTimeout(()=>setOk(false), 2500);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 401 || status === 403) {
        navigate('/login');
        return;
      }
      setErr(e?.response?.data?.message || 'Falha ao enviar interesse.');
      setTimeout(()=>setErr(null), 3500);
    } finally {
      setLoading(false);
    }
  }

  const disabled = checking || loading || exists.exists;

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <Button onClick={send} disabled={disabled}>
          {checking ? 'Verificando...' :
            exists.exists ? (
              exists.status === 'aceito' ? 'Já aceito' :
              exists.status === 'recusado' ? 'Já recusado' :
              'Já enviado'
            ) :
            (loading ? 'Enviando...' : ok ? 'Enviado!' : 'Tenho interesse')}
        </Button>

        {exists.exists && (
          <span
            className={
              'text-xs px-2 py-1 rounded ' +
              (exists.status === 'aceito'
                ? 'bg-emerald-100 text-emerald-700'
                : exists.status === 'recusado'
                ? 'bg-rose-100 text-rose-700'
                : 'bg-amber-100 text-amber-700')
            }
          >
            {exists.status === 'aceito' ? 'Aceito' : exists.status === 'recusado' ? 'Recusado' : 'Pendente'}
          </span>
        )}
      </div>

      {err && <div className="text-xs text-rose-600 mt-1">{err}</div>}
    </div>
  );
}