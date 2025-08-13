import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import Card from '../componentes/Card';
import InterestButton from '../componentes/InterestButton';

type Tipo = 'empresa'|'startup'|'universidade';

export default function Detalhe() {
  const params = useParams(); // { tipo, id }
  const tipo = (params.tipo as Tipo) ?? 'empresa';
  const id = params.id as string;

  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState<string|null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true); setErr(null);
        const { data } = await api.get(`/${tipo}s/${id}`);
        setData(data);
      } catch (e:any) {
        setErr(e?.response?.data?.message || 'Falha ao carregar.');
      } finally { setLoading(false); }
    })();
  }, [tipo, id]);

  if (loading) return <div className="max-w-4xl mx-auto mt-8">Carregando...</div>;
  if (err) return <div className="max-w-4xl mx-auto mt-8 text-rose-600">{err}</div>;
  if (!data) return null;

  const titulo =
    tipo === 'empresa' ? (data.nome_fantasia || data.razao_social)
    : tipo === 'startup' ? data.nome_startup
    : data.nome_universidade;

  return (
    <div className="max-w-4xl mx-auto mt-8 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{titulo}</h1>
        <InterestButton toTipo={tipo} toId={id} />
      </div>

      <Card className="p-6 space-y-2">
        {tipo === 'empresa' && (
          <>
            <p><b>Segmento:</b> {data.segmento_mercado || '-'}</p>
            <p><b>Cidade/UF:</b> {data.cidade || '-'} / {data.estado || '-'}</p>
            <p><b>Nº Colaboradores:</b> {data.numero_colaboradores ?? '-'}</p>
            <p><b>Site:</b> {data.site || '-'}</p>
            <p><b>Telefone:</b> {data.telefone || '-'}</p>
            {data.descricao && <p className="text-slate-700">{data.descricao}</p>}
          </>
        )}

        {tipo === 'startup' && (
          <>
            <p><b>Segmento:</b> {data.segmento_mercado || '-'}</p>
            <p><b>Cidade/UF:</b> {data.cidade || '-'} / {data.estado || '-'}</p>
            <p><b>Nº Colaboradores:</b> {data.numero_colaboradores ?? '-'}</p>
            <p><b>Site:</b> {data.site || '-'}</p>
            <p><b>Telefone:</b> {data.telefone || '-'}</p>
            {data.descricao_solucao && <p className="text-slate-700">{data.descricao_solucao}</p>}
            {data.cases && <p className="text-slate-700"><b>Cases:</b> {data.cases}</p>}
          </>
        )}

        {tipo === 'universidade' && (
          <>
            <p><b>Cidade/UF:</b> {data.cidade || '-'} / {data.estado || '-'}</p>
            <p><b>Site:</b> {data.site || '-'}</p>
            <p><b>Telefone:</b> {data.telefone || '-'}</p>
            {data.laboratorios_disponiveis && <p className="text-slate-700">{data.laboratorios_disponiveis}</p>}
          </>
        )}
      </Card>
    </div>
  );
}