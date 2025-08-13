import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../lib/api';
import Card from '../componentes/Card';
import Badge from '../componentes/Badge';
import Button from '../componentes/Button';
import { SkeletonRow } from '../componentes/Skeleton';
import EmptyState from '../componentes/EmptyState';
import InterestButton from '../componentes/InterestButton';
import { Link } from 'react-router-dom';

type Item = {
  id: string;
  tipo: 'empresa'|'startup'|'universidade';
  nome: string;
  segmento?: string | null;
  cidade?: string | null;
  estado?: string | null;
  resumo?: string | null;
};
type Resp = { page: number; limit: number; total: number; totalPages: number; items: Item[]; };

// shape de detalhe público (campos possíveis das 3 entidades)
type Detalhe = {
  id: string;
  nome_fantasia?: string;
  razao_social?: string;
  nome_startup?: string;
  nome_universidade?: string;
  segmento_mercado?: string | null;
  descricao?: string | null;
  descricao_solucao?: string | null;
  necessidades?: string | null;
  laboratorios_disponiveis?: string | null;
  cidade?: string | null;
  estado?: string | null;
  site?: string | null;
  telefone?: string | null;
};

export default function Catalog() {
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState<string>('');
  const [segmento, setSegmento] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [page, setPage] = useState(1);
  const [resp, setResp] = useState<Resp | null>(null);
  const [loading, setLoading] = useState(false);

  // estado do modal de detalhes
  const [modalOpen, setModalOpen] = useState(false);
  const [detalhe, setDetalhe] = useState<Detalhe | null>(null);
  const [loadingDetalhe, setLoadingDetalhe] = useState(false);

  const fetchData = async (p = 1) => {
    setLoading(true);
    try {
      const params: any = { page: p, limit: 12 };
      if (q) params.q = q;
      if (tipo) params.tipo = tipo;
      if (segmento) params.segmento = segmento;
      if (cidade) params.cidade = cidade;
      if (estado) params.estado = estado;
      const { data } = await api.get('/buscar', { params });
      setResp(data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(page); /* eslint-disable-next-line */ }, []);
  const onSubmit = (e: FormEvent) => { e.preventDefault(); setPage(1); fetchData(1); };

  // abre modal e carrega detalhes públicos
  const abrirDetalhes = async (item: Item) => {
    setModalOpen(true);
    setLoadingDetalhe(true);
    setDetalhe(null);
    try {
      const endpoint = `/${item.tipo}s/${item.id}`;
      const { data } = await api.get(endpoint);
      setDetalhe(data);
    } catch {
      setDetalhe(null);
    } finally {
      setLoadingDetalhe(false);
    }
  };

  return (
    <div>
      <section className="pt-10 pb-6">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Maringá Conecta: empresas, startups e universidades
          </h1>
          <p className="text-slate-600 mt-2">Busque por segmento, cidade, laboratórios e muito mais.</p>
        </div>

        <form onSubmit={onSubmit}
          className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-4 grid md:grid-cols-12 gap-3">
          <input
            className="md:col-span-4 border border-slate-300 rounded-md px-3 py-2"
            placeholder="O que você procura? (ex: IA, agro…) "
            value={q} onChange={e=>setQ(e.target.value)}
          />
          <select className="md:col-span-2 border border-slate-300 rounded-md px-3 py-2"
                  value={tipo} onChange={e=>setTipo(e.target.value)}>
            <option value="">Todos os tipos</option>
            <option value="empresa">Empresa</option>
            <option value="startup">Startup</option>
            <option value="universidade">Universidade</option>
          </select>
          <input className="md:col-span-2 border border-slate-300 rounded-md px-3 py-2"
                 placeholder="Segmento" value={segmento} onChange={e=>setSegmento(e.target.value)} />
          <input className="md:col-span-2 border border-slate-300 rounded-md px-3 py-2"
                 placeholder="Cidade" value={cidade} onChange={e=>setCidade(e.target.value)} />
          <input className="md:col-span-1 border border-slate-300 rounded-md px-3 py-2"
                 placeholder="UF" value={estado} onChange={e=>setEstado(e.target.value)} />
          <Button className="md:col-span-1">Buscar</Button>
        </form>
      </section>

      <section>
        {loading && (
          <div className="grid md:grid-cols-3 gap-3">
            {Array.from({length:6}).map((_,i)=> <SkeletonRow key={i} />)}
          </div>
        )}

        {!loading && resp && resp.items.length === 0 && (
          <EmptyState title="Nenhum resultado encontrado."
                      subtitle="Tente ajustar os filtros ou termos de busca." />
        )}

        {!loading && resp && resp.items.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-slate-600">
                Exibindo {resp.items.length} de {resp.total} resultados • Página {resp.page} / {resp.totalPages}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {resp.items.map((it) => (
                <Card key={it.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <Badge color={it.tipo === 'empresa' ? 'indigo' : it.tipo === 'startup' ? 'emerald' : 'rose'}>
                      {it.tipo}
                    </Badge>
                    {(it.cidade || it.estado) && (
                      <span className="text-xs text-slate-500">
                        {it.cidade || '-'} / {it.estado || '-'}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-lg font-semibold">{it.nome}</h3>
                  {it.segmento && <p className="text-sm text-slate-600">Segmento: {it.segmento}</p>}
                  {it.resumo && <p className="text-sm mt-2 line-clamp-3">{it.resumo}</p>}

                  {/* AQUI: ações do card */}
                  <div className="mt-4 flex items-center justify-between">
                    <InterestButton toTipo={it.tipo} toId={it.id} />
                    <Link
                        to={`/detalhe/${it.tipo}/${it.id}`}
                        className="text-sm text-indigo-600 hover:underline"
                      >
                        Ver detalhes
                      </Link>   
                 </div>
                </Card>
              ))}
            </div>

            <div className="flex gap-2 mt-6 justify-center">
              <button
                disabled={page<=1}
                onClick={()=>{ const p = page-1; setPage(p); fetchData(p); }}
                className="px-3 py-1 rounded-md border border-slate-300 disabled:opacity-50"
              >Anterior</button>
              <button
                disabled={page>=resp.totalPages}
                onClick={()=>{ const p = page+1; setPage(p); fetchData(p); }}
                className="px-3 py-1 rounded-md border border-slate-300 disabled:opacity-50"
              >Próxima</button>
            </div>
          </>
        )}
      </section>

      {/* Modal de Detalhes */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-lg w-full p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {detalhe
                  ? (detalhe.nome_fantasia || detalhe.razao_social || detalhe.nome_startup || detalhe.nome_universidade || 'Detalhes')
                  : 'Carregando...'}
              </h2>
              <button
                className="text-slate-500 hover:text-slate-700"
                onClick={()=>{ setModalOpen(false); setDetalhe(null); }}
                aria-label="Fechar"
              >✕</button>
            </div>

            <div className="mt-3">
              {loadingDetalhe && <p>Carregando detalhes…</p>}
              {!loadingDetalhe && detalhe && (
                <div className="space-y-2 text-sm">
                  {(detalhe.cidade || detalhe.estado) && (
                    <p><b>Cidade/UF:</b> {detalhe.cidade || '-'} / {detalhe.estado || '-'}</p>
                  )}
                  {detalhe.segmento_mercado && <p><b>Segmento:</b> {detalhe.segmento_mercado}</p>}
                  {detalhe.site && <p><b>Site:</b> {detalhe.site}</p>}
                  {detalhe.telefone && <p><b>Telefone:</b> {detalhe.telefone}</p>}
                  {detalhe.descricao && <p className="whitespace-pre-line">{detalhe.descricao}</p>}
                  {detalhe.descricao_solucao && <p className="whitespace-pre-line">{detalhe.descricao_solucao}</p>}
                  {detalhe.necessidades && <p className="whitespace-pre-line"><b>Necessidades:</b> {detalhe.necessidades}</p>}
                  {detalhe.laboratorios_disponiveis && <p className="whitespace-pre-line"><b>Laboratórios:</b> {detalhe.laboratorios_disponiveis}</p>}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button onClick={()=>{ setModalOpen(false); setDetalhe(null); }}>
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}