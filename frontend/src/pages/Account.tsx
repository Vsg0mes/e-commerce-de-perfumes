import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Sparkles, User, MapPin, Lock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';
const inputClass =
  'mt-1.5 block w-full rounded-xl border border-[#27272a] bg-[#080808] text-gray-100 placeholder-gray-500 shadow-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 text-sm px-4 py-2.5 transition-colors';
const labelClass = 'block text-xs uppercase tracking-wider font-medium text-gray-300';
const cardClass =
  'bg-[#121214] shadow-sm rounded-2xl border border-[#27272a] p-6 sm:p-8';
const buttonClass =
  'px-6 py-2.5 rounded-xl bg-[#D4AF37] text-[#080808] text-xs font-cinzel uppercase tracking-wider font-semibold hover:bg-[#E5C358] shadow-[0_0_20px_rgba(212,175,55,0.25)] disabled:opacity-50 disabled:cursor-not-allowed transition-all';

type Feedback = { type: 'success' | 'error'; text: string } | null;

function FeedbackBox({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  const ok = feedback.type === 'success';
  return (
    <div
      role="alert"
      className={`flex items-center gap-2.5 p-3.5 rounded-xl text-sm border ${
        ok
          ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
          : 'bg-red-950/40 text-red-300 border-red-800/60'
      }`}
    >
      {ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
      {feedback.text}
    </div>
  );
}

const emptyAddress = { zipCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' };

export function Account() {
  const navigate = useNavigate();
  const { token, user, setAuth, logout } = useAuthStore();
  const headers = { Authorization: `Bearer ${token}` };

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [address, setAddress] = useState(emptyAddress);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<Feedback>(null);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<Feedback>(null);

  const handleUnauthorized = (err: unknown) => {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      logout();
      navigate('/login', { state: { from: '/account' } });
      return true;
    }
    return false;
  };
  const errorText = (err: unknown, fallback: string) =>
    (axios.isAxiosError(err) && err.response?.data?.message) || fallback;

  const applyMe = (me: any) => {
    setProfile({ name: me.name || '', phone: me.phone || '' });
    const a = me.address;
    setAddress(a ? { ...emptyAddress, ...a, complement: a.complement || '' } : emptyAddress);
  };

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await axios.get(`${apiBase}/users/me`, { headers });
      applyMe(res.data.data);
    } catch (err) {
      if (!handleUnauthorized(err)) setLoadError(errorText(err, 'Não foi possível carregar seus dados.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileFeedback(null);

    // Só envia endereço se algum campo foi preenchido (todos os obrigatórios são validados no servidor)
    const hasAddress = Object.entries(address).some(([k, v]) => k !== 'complement' && String(v).trim());
    try {
      const res = await axios.patch(
        `${apiBase}/users/me`,
        { name: profile.name, phone: profile.phone, ...(hasAddress && { address }) },
        { headers },
      );
      applyMe(res.data.data);
      if (user && token) setAuth({ ...user, name: res.data.data.name }, token); // atualiza o nome no header
      setProfileFeedback({ type: 'success', text: 'Dados atualizados com sucesso.' });
    } catch (err) {
      if (!handleUnauthorized(err)) setProfileFeedback({ type: 'error', text: errorText(err, 'Erro ao salvar os dados.') });
    } finally {
      setProfileLoading(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwFeedback(null);
    if (pw.newPassword !== pw.confirm) {
      setPwFeedback({ type: 'error', text: 'A confirmação não confere com a nova senha.' });
      return;
    }
    setPwLoading(true);
    try {
      await axios.put(
        `${apiBase}/users/me/password`,
        { currentPassword: pw.currentPassword, newPassword: pw.newPassword },
        { headers },
      );
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwFeedback({ type: 'success', text: 'Senha alterada com sucesso.' });
    } catch (err) {
      if (!handleUnauthorized(err)) setPwFeedback({ type: 'error', text: errorText(err, 'Erro ao alterar a senha.') });
    } finally {
      setPwLoading(false);
    }
  };

  const setAddr = (field: keyof typeof emptyAddress) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress(prev => ({ ...prev, [field]: e.target.value }));

  if (loading) {
    return (
      <div className="bg-[#080808] text-gray-400 min-h-screen p-12 text-center">
        Carregando...
      </div>
    );
  }

  return (
    <div className="bg-[#080808] text-gray-100 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="pb-6 border-b border-[#1f1f23]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#D4AF37]/25 bg-[#121214]/80 mb-3">
            <Sparkles size={12} className="text-[#D4AF37]" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-cinzel text-[#D4AF37] font-semibold">
              Configurações
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-light text-white tracking-tight">
            Minha <span className="italic text-gold-gradient font-normal">conta</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1 font-light">
            Gerencie seus dados pessoais, endereço de entrega e segurança da conta
          </p>
        </div>

        {loadError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-950/30 border border-red-800/60 text-sm text-red-300 flex items-center justify-between gap-4"
          >
            {loadError}
            <button
              onClick={load}
              className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
            >
              Tentar de novo
            </button>
          </div>
        )}

        <form onSubmit={saveProfile} className={`${cardClass} space-y-6`}>
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#1f1f23]">
            <User size={19} className="text-[#D4AF37]" />
            <h2 className="text-xl font-serif font-semibold text-white">
              Dados pessoais e endereço
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="name">Nome</label>
              <input
                id="name"
                required
                minLength={2}
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="phone">Telefone</label>
              <input
                id="phone"
                type="tel"
                value={profile.phone}
                onChange={e => setProfile({ ...profile, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="email">E-mail</label>
              <input
                id="email"
                value={user?.email || ''}
                disabled
                className={`${inputClass} opacity-60 cursor-not-allowed`}
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={16} className="text-[#D4AF37]" />
              <h3 className="text-sm font-cinzel uppercase tracking-wider font-semibold text-white">
                Endereço de entrega
              </h3>
            </div>
            <div className="grid gap-5 sm:grid-cols-6">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="zipCode">CEP</label>
                <input
                  id="zipCode"
                  inputMode="numeric"
                  maxLength={9}
                  placeholder="00000-000"
                  value={address.zipCode}
                  onChange={setAddr('zipCode')}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-3">
                <label className={labelClass} htmlFor="street">Rua</label>
                <input
                  id="street"
                  value={address.street}
                  onChange={setAddr('street')}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-1">
                <label className={labelClass} htmlFor="number">Nº</label>
                <input
                  id="number"
                  value={address.number}
                  onChange={setAddr('number')}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="complement">Complemento</label>
                <input
                  id="complement"
                  value={address.complement}
                  onChange={setAddr('complement')}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-4">
                <label className={labelClass} htmlFor="neighborhood">Bairro</label>
                <input
                  id="neighborhood"
                  value={address.neighborhood}
                  onChange={setAddr('neighborhood')}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-4">
                <label className={labelClass} htmlFor="city">Cidade</label>
                <input
                  id="city"
                  value={address.city}
                  onChange={setAddr('city')}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="state">Estado</label>
                <input
                  id="state"
                  value={address.state}
                  onChange={setAddr('state')}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <FeedbackBox feedback={profileFeedback} />
          <div className="pt-1">
            <button type="submit" disabled={profileLoading} className={buttonClass}>
              {profileLoading ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>

        <form onSubmit={savePassword} className={`${cardClass} space-y-6`}>
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#1f1f23]">
            <Lock size={19} className="text-[#D4AF37]" />
            <h2 className="text-xl font-serif font-semibold text-white">
              Alterar senha
            </h2>
          </div>

          <div>
            <label className={labelClass} htmlFor="currentPassword">Senha atual</label>
            <input
              id="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              value={pw.currentPassword}
              onChange={e => setPw({ ...pw, currentPassword: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="newPassword">Nova senha</label>
              <input
                id="newPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={pw.newPassword}
                onChange={e => setPw({ ...pw, newPassword: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="confirm">Confirmar nova senha</label>
              <input
                id="confirm"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={pw.confirm}
                onChange={e => setPw({ ...pw, confirm: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <FeedbackBox feedback={pwFeedback} />
          <div className="pt-1">
            <button type="submit" disabled={pwLoading} className={buttonClass}>
              {pwLoading ? 'Alterando...' : 'Alterar senha'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
