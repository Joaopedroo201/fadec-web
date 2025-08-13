import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Card from '../componentes/Card';
import Button from '../componentes/Button';
import TextInput from '../componentes/TextInput';

type Interesse = {
  id: string;
  from_tipo: 'empresa'|'startup'|'universidade';
  from_id: string;
  to_tipo: 'empresa'|'startup'|'universidade';
  to_id: string;
  status: 'pendente'|'aceito'|'recusado';
  mensagem?: string|null;
  created_at: string;
  alvo?: { tipo:string; id:string; nome?:string; cidade?:string; estado?:string; cnpj?:string };
};

export default function Interesses() {
  const [incoming, setIncoming] = useState<Interesse[]>([]);
  const [outgoing, setOutgoing] = useState<Interesse[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string|null>(null);

  // formulário simples para criar interesse manualmente (alvo conhecido)
  const [toTipo, setToTipo] = useState<'empresa'|'startup'|'universidade'>('startup');
  const [toId, setToId] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function load() {
    try {
      setLoading(true); setErr(null);
      const [a, b] = await Promise.all([
        api.get('/interesses/me/incoming'),
        api.get('/interesses/me/outgoing'),
      ]);
      setIncoming(a.data || []);
      setOutgoing(b.data || []);
    } catch (e:any) {
      setErr(e?.response?.data?.message || 'Falha ao carregar interesses.');
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function criar() {
    if (!toId) return;
    await api.post('/interesses', { to_tipo: toTipo, to_id: toId, mensagem });
    setToId(''); setMensagem('');
    await load();
  }

  async function aceitar(id: string) {
    await api.patch(`/interesses/${id}/aceitar`, {});
    await load();
  }
  async function recusar(id: string) {
    await api.patch(`/interesses/${id}/recusar`, {});
    await load();
  }
  async function excluir(id: string) {
    await api.delete(`/interesses/${id}`);
    await load();
  }

  return (
    <div className="max-w-5xl mx-auto mt-8 space-y-6">
      <h1 className="text-2xl font-semibold">Interesses</h1>

      <Card className="p-4">
        <h2 className="font-medium mb-2">Criar interesse (teste rápido)</h2>
        <div className="grid md:grid-cols-4 gap-3">
          <label className="text-sm">
            <span>Tipo alvo</span>
            <select className="mt-1 w-full border rounded-md px-3 py-2"
              value={toTipo} onChange={e=>setToTipo(e.target.value as any)}>
              <option value="empresa">Empresa</option>
              <option value="startup">Startup</option>
              <option value="universidade">Universidade</option>
            </select>
          </label>
          <TextInput label="ID alvo" value={toId} onChange={setToId} placeholder="UUID da entidade"/>
          <TextInput label="Mensagem (opcional)" value={mensagem} onChange={setMensagem}/>
          <div className="flex items-end">
            <Button onClick={criar} disabled={!toId}>Enviar interesse</Button>
          </div>
        </div>
      </Card>

      {err && <p className="text-rose-600">{err}</p>}

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-4">
          <h2 className="font-medium mb-3">Recebidos</h2>
          {loading ? 'Carregando...' : (
            <ul className="space-y-3">
              {incoming.map(i => (
                <li key={i.id} className="border rounded-md p-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm">
                        <b>De:</b> {i.from_tipo} • <b>Status:</b> {i.status}
                      </div>
                      {i.alvo && (
                        <div className="text-xs text-gray-600">
                          <b>Interessado:</b> {i.alvo.nome ?? i.alvo.id} ({i.alvo.tipo})
                          {i.alvo.cidade ? ` • ${i.alvo.cidade}-${i.alvo.estado ?? ''}` : ''}
                        </div>
                      )}
                      {i.mensagem && <div className="text-xs italic mt-1">{i.mensagem}</div>}
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={()=>aceitar(i.id)} disabled={i.status==='aceito'}>Aceitar</Button>
                      <Button onClick={()=>recusar(i.id)} className="bg-amber-600 hover:bg-amber-700" disabled={i.status==='recusado'}>Recusar</Button>
                      <Button onClick={()=>excluir(i.id)} className="bg-rose-600 hover:bg-rose-700">Excluir</Button>
                    </div>
                  </div>
                </li>
              ))}
              {incoming.length === 0 && <li className="text-sm text-gray-500">Nenhum interesse recebido.</li>}
            </ul>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-medium mb-3">Enviados</h2>
          {loading ? 'Carregando...' : (
            <ul className="space-y-3">
              {outgoing.map(i => (
                <li key={i.id} className="border rounded-md p-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm">
                        <b>Para:</b> {i.to_tipo} • <b>Status:</b> {i.status}
                      </div>
                      {i.alvo && (
                        <div className="text-xs text-gray-600">
                          <b>Alvo:</b> {i.alvo.nome ?? i.alvo.id} ({i.alvo.tipo})
                          {i.alvo.cidade ? ` • ${i.alvo.cidade}-${i.alvo.estado ?? ''}` : ''}
                        </div>
                      )}
                      {i.mensagem && <div className="text-xs italic mt-1">{i.mensagem}</div>}
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={()=>excluir(i.id)} className="bg-rose-600 hover:bg-rose-700">Excluir</Button>
                    </div>
                  </div>
                </li>
              ))}
              {outgoing.length === 0 && <li className="text-sm text-gray-500">Nenhum interesse enviado.</li>}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}