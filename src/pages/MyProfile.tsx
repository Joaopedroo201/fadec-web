import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { getToken } from '../lib/auth';
import { decodeJwt } from '../lib/jwt';
import TextInput from '../componentes/TextInput';
import Card from '../componentes/Card';
import Button from '../componentes/Button';
import { onlyDigits } from '../lib/masks';

type Tipo = 'empresa'|'startup'|'universidade';

export default function MyProfile() {
  const token = getToken();
  const tipo = useMemo<Tipo | null>(
    () => (token ? (decodeJwt(token!)?.tipo as Tipo | undefined) || null : null),
    [token]
  );

  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!tipo) return;
    (async () => {
      setLoading(true); setErr(null);
      try {
        const { data } = await api.get(`/${tipo}s/me`);
        setData(data);
      } catch (e: any) {
        setErr(e?.response?.data?.message || 'Erro ao carregar perfil.');
      } finally { setLoading(false); }
    })();
  }, [tipo]);

  const buildPayload = (t: Tipo, src: any) => {
    // remove campos somente-leitura
    const raw = { ...src };
    delete raw.id;
    delete raw.user;
    delete raw.created_at;
    delete raw.updated_at;
    delete raw.deleted_at;

    // normalizações por tipo
    if (t === 'empresa') {
      return {
        razao_social: raw.razao_social ?? '',
        nome_fantasia: raw.nome_fantasia ?? '',
        cnpj: raw.cnpj ? onlyDigits(raw.cnpj) : undefined,
        segmento_mercado: raw.segmento_mercado ?? '',
        numero_colaboradores: raw.numero_colaboradores ? Number(raw.numero_colaboradores) : 0,
        necessidades: raw.necessidades ?? undefined,
        descricao: raw.descricao ?? undefined,
        site: raw.site ?? undefined,
        telefone: raw.telefone ? onlyDigits(raw.telefone) : undefined,
        cidade: raw.cidade ?? undefined,
        estado: raw.estado ?? undefined,
        publico: typeof raw.publico === 'boolean' ? raw.publico : true,
      };
    }
    if (t === 'startup') {
      return {
        nome_startup: raw.nome_startup ?? '',
        cnpj: raw.cnpj ? onlyDigits(raw.cnpj) : undefined,
        segmento_mercado: raw.segmento_mercado ?? '',
        numero_colaboradores: raw.numero_colaboradores ? Number(raw.numero_colaboradores) : 0,
        cidade: raw.cidade ?? undefined,
        estado: raw.estado ?? undefined,
        site: raw.site ?? undefined,
        telefone: raw.telefone ? onlyDigits(raw.telefone) : undefined,
        descricao_solucao: raw.descricao_solucao ?? '',
        cases: raw.cases ?? undefined,
        publico: typeof raw.publico === 'boolean' ? raw.publico : true,
      };
    }
    // universidade
    return {
      nome_universidade: raw.nome_universidade ?? '',
      cnpj: raw.cnpj ? onlyDigits(raw.cnpj) : undefined,
      cidade: raw.cidade ?? undefined,
      estado: raw.estado ?? undefined,
      site: raw.site ?? undefined,
      telefone: raw.telefone ? onlyDigits(raw.telefone) : undefined,
      laboratorios_disponiveis: raw.laboratorios_disponiveis ?? '',
      publico: typeof raw.publico === 'boolean' ? raw.publico : true,
    };
  };

  const save = async () => {
    if (!tipo) return;
    setMsg(null); setErr(null);
    try {
      const payload = buildPayload(tipo, data);
      const { data: updated } = await api.patch(`/${tipo}s/me`, payload);
      setData(updated);
      setMsg('Dados salvos com sucesso!');
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Falha ao salvar.');
    }
  };

  if (!tipo) return <p className="mt-6 text-center">Não foi possível identificar seu tipo no token.</p>;
  if (loading) return <p className="mt-6 text-center">Carregando…</p>;

  return (
    <div className="max-w-4xl mx-auto mt-6">
      <h1 className="text-2xl font-semibold mb-4">Meu Perfil ({tipo})</h1>
      {err && <p className="text-sm text-rose-600 mb-3">{err}</p>}
      {msg && <p className="text-sm text-emerald-700 mb-3">{msg}</p>}

      <Card className="p-5">
        {tipo === 'empresa' && <EmpresaForm data={data} setData={setData} />}
        {tipo === 'startup' && <StartupForm data={data} setData={setData} />}
        {tipo === 'universidade' && <UniversidadeForm data={data} setData={setData} />}
        <div className="mt-4">
          <Button onClick={save}>Salvar</Button>
        </div>
      </Card>
    </div>
  );
}

/** helper simples para onChange */
function bind<T>(setData: (v: any)=>void, key: keyof T) {
  return (value: any) => setData((d: any) => ({ ...d, [key]: value }));
}

/** Forms */
function EmpresaForm({ data, setData }: any) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <TextInput label="Razão Social" value={data.razao_social||''} onChange={bind(setData, 'razao_social')} />
      <TextInput label="Nome Fantasia" value={data.nome_fantasia||''} onChange={bind(setData, 'nome_fantasia')} />
      <TextInput label="CNPJ" value={data.cnpj||''} onChange={bind(setData, 'cnpj')} inputMode="numeric" maxLength={18}/>
      <TextInput label="Segmento" value={data.segmento_mercado||''} onChange={bind(setData, 'segmento_mercado')} />
      <TextInput label="Nº Colaboradores" value={data.numero_colaboradores??0} onChange={bind(setData, 'numero_colaboradores')} type="number" />
      <TextInput label="Cidade" value={data.cidade||''} onChange={bind(setData, 'cidade')} />
      <TextInput label="Estado (UF)" value={data.estado||''} onChange={bind(setData, 'estado')} />
      <TextInput label="Site" value={data.site||''} onChange={bind(setData, 'site')} />
      <TextInput label="Telefone" value={data.telefone||''} onChange={bind(setData, 'telefone')} inputMode="numeric" maxLength={16}/>
      <TextInput label="Necessidades" value={data.necessidades||''} onChange={bind(setData, 'necessidades')} textarea />
      <TextInput label="Descrição" value={data.descricao||''} onChange={bind(setData, 'descricao')} textarea />
    </div>
  );
}

function StartupForm({ data, setData }: any) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <TextInput label="Nome da Startup" value={data.nome_startup||''} onChange={bind(setData, 'nome_startup')} />
      <TextInput label="CNPJ (opcional)" value={data.cnpj||''} onChange={bind(setData, 'cnpj')} inputMode="numeric" maxLength={18}/>
      <TextInput label="Segmento" value={data.segmento_mercado||''} onChange={bind(setData, 'segmento_mercado')} />
      <TextInput label="Nº Colaboradores" value={data.numero_colaboradores??0} onChange={bind(setData, 'numero_colaboradores')} type="number" />
      <TextInput label="Cidade" value={data.cidade||''} onChange={bind(setData, 'cidade')} />
      <TextInput label="Estado (UF)" value={data.estado||''} onChange={bind(setData, 'estado')} />
      <TextInput label="Site" value={data.site||''} onChange={bind(setData, 'site')} />
      <TextInput label="Telefone" value={data.telefone||''} onChange={bind(setData, 'telefone')} inputMode="numeric" maxLength={16}/>
      <TextInput label="Descrição da Solução" value={data.descricao_solucao||''} onChange={bind(setData, 'descricao_solucao')} textarea />
      <TextInput label="Cases (opcional)" value={data.cases||''} onChange={bind(setData, 'cases')} textarea />
    </div>
  );
}

function UniversidadeForm({ data, setData }: any) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <TextInput label="Nome da Universidade" value={data.nome_universidade||''} onChange={bind(setData, 'nome_universidade')} />
      <TextInput label="CNPJ (opcional)" value={data.cnpj||''} onChange={bind(setData, 'cnpj')} inputMode="numeric" maxLength={18}/>
      <TextInput label="Cidade" value={data.cidade||''} onChange={bind(setData, 'cidade')} />
      <TextInput label="Estado (UF)" value={data.estado||''} onChange={bind(setData, 'estado')} />
      <TextInput label="Site" value={data.site||''} onChange={bind(setData, 'site')} />
      <TextInput label="Telefone" value={data.telefone||''} onChange={bind(setData, 'telefone')} inputMode="numeric" maxLength={16}/>
      <TextInput label="Laboratórios Disponíveis" value={data.laboratorios_disponiveis||''} onChange={bind(setData, 'laboratorios_disponiveis')} textarea />
    </div>
  );
}