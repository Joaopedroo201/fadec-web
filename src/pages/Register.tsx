import { useState } from 'react';
import { api } from '../lib/api';
import Card from '../componentes/Card';
import Button from '../componentes/Button';
import TextInput from '../componentes/TextInput';
import { setToken } from '../lib/auth';
import { useNavigate } from 'react-router-dom';
import { formatCNPJ, formatPhoneBR, onlyDigits } from '../lib/masks';

type Tipo = 'empresa' | 'startup' | 'universidade';

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState<{ nome:string; email:string; senha:string; tipo:Tipo }>({
    nome: '', email: '', senha: '', tipo: 'empresa'
  });

  const [empresa, setEmpresa] = useState({
    razao_social:'', nome_fantasia:'', cnpj:'', segmento_mercado:'',
    numero_colaboradores: 0, cidade:'', estado:'', site:'', telefone:'',
    necessidades:'', descricao:'', publico: true
  });

  const [startup, setStartup] = useState({
    nome_startup:'', cnpj:'', segmento_mercado:'', numero_colaboradores: 0,
    cidade:'', estado:'', site:'', telefone:'', descricao_solucao:'', cases:'', publico: true
  });

  const [universidade, setUniversidade] = useState({
    nome_universidade:'', cnpj:'', cidade:'', estado:'', site:'', telefone:'', laboratorios_disponiveis:'', publico: true
  });

  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const change = (k: keyof typeof form, v: any) => setForm(s => ({ ...s, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setLoading(true);
    try {
      const payload: any = { ...form };

      if (form.tipo === 'empresa') {
        payload.empresa = {
          ...empresa,
          cnpj: onlyDigits(empresa.cnpj),
          telefone: onlyDigits(empresa.telefone),
        };
      }
      if (form.tipo === 'startup') {
        payload.startup = {
          ...startup,
          cnpj: onlyDigits(startup.cnpj),
          telefone: onlyDigits(startup.telefone),
        };
      }
      if (form.tipo === 'universidade') {
        payload.universidade = {
          ...universidade,
          cnpj: onlyDigits(universidade.cnpj),
          telefone: onlyDigits(universidade.telefone),
        };
      }

      // 1) Registrar
      await api.post('/auth/register', payload);

      // 2) Auto-login
      const { data } = await api.post('/auth/login', { email: form.email, senha: form.senha });
      const token = data?.access_token || data?.accessToken;
      if (token) {
        setToken(token);
        // 3) Redirecionar para /me conforme tipo
        const to = '/me';  
        navigate(to, { replace: true });
      } else {
        // fallback: ir para login
        navigate('/login', { replace: true });
      }
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Falha no cadastro.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <h1 className="text-2xl font-semibold mb-4">Cadastre-se</h1>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3">
            <TextInput label="Nome" value={form.nome} onChange={(v)=>change('nome', v)} />
            <TextInput label="E-mail" value={form.email} onChange={(v)=>change('email', v)} />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <TextInput label="Senha" value={form.senha} onChange={(v)=>change('senha', v)} type="password" />
            <label className="block text-sm">
              <span>Tipo</span>
              <select className="mt-1 w-full border rounded-md px-3 py-2"
                      value={form.tipo} onChange={e=>change('tipo', e.target.value as Tipo)}>
                <option value="empresa">Empresa</option>
                <option value="startup">Startup</option>
                <option value="universidade">Universidade</option>
              </select>
            </label>
          </div>

          {form.tipo === 'empresa' && (
            <div className="grid md:grid-cols-2 gap-3">
              <TextInput label="Razão Social" value={empresa.razao_social} onChange={v=>setEmpresa(s=>({...s,razao_social:v}))}/>
              <TextInput label="Nome Fantasia" value={empresa.nome_fantasia} onChange={v=>setEmpresa(s=>({...s,nome_fantasia:v}))}/>
              <TextInput label="CNPJ" value={empresa.cnpj} onChange={v=>setEmpresa(s=>({...s,cnpj:formatCNPJ(v)}))} inputMode="numeric" maxLength={18}/>
              <TextInput label="Segmento" value={empresa.segmento_mercado} onChange={v=>setEmpresa(s=>({...s,segmento_mercado:v}))}/>
              <TextInput label="Nº Colaboradores" type="number"
                         value={empresa.numero_colaboradores as any}
                         onChange={v=>setEmpresa(s=>({...s,numero_colaboradores:Number(v)||0}))}/>
              <TextInput label="Cidade" value={empresa.cidade} onChange={v=>setEmpresa(s=>({...s,cidade:v}))}/>
              <TextInput label="Estado (UF)" value={empresa.estado} onChange={v=>setEmpresa(s=>({...s,estado:v}))}/>
              <TextInput label="Site" value={empresa.site} onChange={v=>setEmpresa(s=>({...s,site:v}))}/>
              <TextInput label="Telefone" value={empresa.telefone} onChange={v=>setEmpresa(s=>({...s,telefone:formatPhoneBR(v)}))} inputMode="numeric" maxLength={16}/>
              <TextInput label="Necessidades" textarea value={empresa.necessidades} onChange={v=>setEmpresa(s=>({...s,necessidades:v}))}/>
              <TextInput label="Descrição" textarea value={empresa.descricao} onChange={v=>setEmpresa(s=>({...s,descricao:v}))}/>
            </div>
          )}

          {form.tipo === 'startup' && (
            <div className="grid md:grid-cols-2 gap-3">
              <TextInput label="Nome da Startup" value={startup.nome_startup} onChange={v=>setStartup(s=>({...s,nome_startup:v}))}/>
              <TextInput label="CNPJ (opcional)" value={startup.cnpj} onChange={v=>setStartup(s=>({...s,cnpj:formatCNPJ(v)}))} inputMode="numeric" maxLength={18}/>
              <TextInput label="Segmento" value={startup.segmento_mercado} onChange={v=>setStartup(s=>({...s,segmento_mercado:v}))}/>
              <TextInput label="Nº Colaboradores" type="number"
                         value={startup.numero_colaboradores as any}
                         onChange={v=>setStartup(s=>({...s,numero_colaboradores:Number(v)||0}))}/>
              <TextInput label="Cidade" value={startup.cidade} onChange={v=>setStartup(s=>({...s,cidade:v}))}/>
              <TextInput label="Estado (UF)" value={startup.estado} onChange={v=>setStartup(s=>({...s,estado:v}))}/>
              <TextInput label="Site" value={startup.site} onChange={v=>setStartup(s=>({...s,site:v}))}/>
              <TextInput label="Telefone" value={startup.telefone} onChange={v=>setStartup(s=>({...s,telefone:formatPhoneBR(v)}))} inputMode="numeric" maxLength={16}/>
              <TextInput label="Descrição da Solução" textarea value={startup.descricao_solucao} onChange={v=>setStartup(s=>({...s,descricao_solucao:v}))}/>
              <TextInput label="Cases (opcional)" textarea value={startup.cases} onChange={v=>setStartup(s=>({...s,cases:v}))}/>
            </div>
          )}

          {form.tipo === 'universidade' && (
            <div className="grid md:grid-cols-2 gap-3">
              <TextInput label="Nome da Universidade" value={universidade.nome_universidade} onChange={v=>setUniversidade(s=>({...s,nome_universidade:v}))}/>
              <TextInput label="CNPJ (opcional)" value={universidade.cnpj} onChange={v=>setUniversidade(s=>({...s,cnpj:formatCNPJ(v)}))} inputMode="numeric" maxLength={18}/>
              <TextInput label="Cidade" value={universidade.cidade} onChange={v=>setUniversidade(s=>({...s,cidade:v}))}/>
              <TextInput label="Estado (UF)" value={universidade.estado} onChange={v=>setUniversidade(s=>({...s,estado:v}))}/>
              <TextInput label="Site" value={universidade.site} onChange={v=>setUniversidade(s=>({...s,site:v}))}/>
              <TextInput label="Telefone" value={universidade.telefone} onChange={v=>setUniversidade(s=>({...s,telefone:formatPhoneBR(v)}))} inputMode="numeric" maxLength={16}/>
              <TextInput label="Laboratórios Disponíveis" textarea value={universidade.laboratorios_disponiveis} onChange={v=>setUniversidade(s=>({...s,laboratorios_disponiveis:v}))}/>
            </div>
          )}

          {err && <p className="text-sm text-rose-600">{err}</p>}
          <Button disabled={loading} className="w-full">
            {loading ? 'Enviando...' : 'Criar conta e entrar'}
          </Button>
        </form>
      </Card>
    </div>
  );
}