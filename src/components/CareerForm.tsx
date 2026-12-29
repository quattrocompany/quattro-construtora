// src/components/CareerForm.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { Send, AlertCircle, CheckCircle2, UploadCloud } from 'lucide-react';
import { saveCandidatura } from '../lib/firebase';
import { adicionarNaLista } from '../lib/brevo';
import { listarVagasDivulgadas, type VagaDivulgada } from '../lib/vagasConecta';

const AREAS_INTERESSE = [
  { value: '', label: 'Selecione a área de interesse...' },
  { value: 'Administrativo', label: 'Administrativo' },
  { value: 'Almoxarifado', label: 'Almoxarifado' },
  { value: 'Arquitetura e Projetos', label: 'Arquitetura e Projetos' },
  { value: 'Assistência Técnica', label: 'Assistência Técnica' },
  { value: 'Comercial', label: 'Comercial / Vendas' },
  { value: 'Compras e Suprimentos', label: 'Compras/Suprimentos' },
  { value: 'Contabilidade', label: 'Contabilidade' },
  { value: 'Contratos', label: 'Contratos' },
  { value: 'Engenharia', label: 'Engenharia' },
  { value: 'Financeiro', label: 'Financeiro' },
  { value: 'Fiscal', label: 'Fiscal' },
  { value: 'Frota e Logística', label: 'Frota e Logística' },
  { value: 'Incorporação', label: 'Incorporação' },
  { value: 'Juridico', label: 'Jurídico' },
  { value: 'Manutenção', label: 'Manutenção' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Meio Ambiente', label: 'Meio Ambiente' },
  { value: 'Obras (Canteiro)', label: 'Obras (Canteiro)' },
  { value: 'Orçamento', label: 'Orçamento' },
  { value: 'Planejamento e Controle de Obras', label: 'Planejamento e Controle de Obras' },
  { value: 'Pós-Venda e Relacionamento', label: 'Pós-Venda e Relacionamento com o Cliente' },
  { value: 'Qualidade', label: 'Qualidade' },
  { value: 'Recepção', label: 'Recepção' },
  { value: 'Recursos Humanos', label: 'Recursos Humanos / DP' },
  { value: 'Segurança do Trabalho', label: 'Segurança do Trabalho' },
  { value: 'Tecnologia', label: 'Tecnologia (TI)' },
  { value: 'Topografia', label: 'Topografia' },
  { value: 'Outra Área', label: 'Outra Área' },
];

const OUTRA_AREA = 'Outra Área';
const OUTRA_AREA_MAX = 45; // "Outra Área: " + texto cabe nos 60 caracteres aceitos no banco

const LABEL_CLASS = "block text-[11px] uppercase font-bold text-zinc-600 mb-1.5 font-['Montserrat']";

const MAX_ARQUIVO_MB = 10;

export const CareerForm: React.FC = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    areaInteresse: '',
    outraArea: '',
    vagaId: '',
    mensagem: '',
    termoAceito: false,
  });
  const [vagas, setVagas] = useState<VagaDivulgada[]>([]);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  useEffect(() => {
    listarVagasDivulgadas('construtora').then((lista) => {
      setVagas(lista);
      // link direto: /trabalhe-conosco?vaga=<id> já seleciona a vaga
      const id = new URLSearchParams(window.location.search).get('vaga');
      if (id && lista.some((v) => v.id === id)) setFormData((d) => ({ ...d, vagaId: id }));
    });
  }, []);
  const vagaSelecionada = useMemo(() => vagas.find((v) => v.id === formData.vagaId), [vagas, formData.vagaId]);
  const perguntasVaga = vagaSelecionada?.perguntas ?? [];

  const vagasOrdenadas = useMemo(
    () => [...vagas].sort((a, b) => a.cargo.localeCompare(b.cargo, 'pt-BR', { sensitivity: 'base' })),
    [vagas],
  );
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleArquivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > MAX_ARQUIVO_MB * 1024 * 1024) {
      setError(`O arquivo deve ter no máximo ${MAX_ARQUIVO_MB}MB.`);
      setArquivo(null);
      e.target.value = '';
      return;
    }
    if (file && !/\.(pdf|docx?)$/i.test(file.name)) {
      setError('O currículo deve ser um arquivo PDF, DOC ou DOCX. Se o nome do arquivo tiver caracteres estranhos, renomeie e tente de novo.');
      setArquivo(null);
      e.target.value = '';
      return;
    }
    if (file && file.name.length > 120) {
      setError('O nome do arquivo está muito longo. Renomeie para um nome mais curto (até 120 caracteres) e anexe de novo.');
      setArquivo(null);
      e.target.value = '';
      return;
    }
    setError(null);
    setArquivo(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (honeypot) {
      setSucesso(true);
      setLoading(false);
      return;
    }

    if (formData.nome.trim().length < 2) {
      setError('Informe seu nome completo.');
      setLoading(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError('Informe um e-mail válido.');
      setLoading(false);
      return;
    }
    const digitos = formData.telefone.replace(/\D/g, '');
    if (digitos.length < 8 || digitos.length > 15) {
      setError('Informe um telefone válido com DDD.');
      setLoading(false);
      return;
    }
    if (!formData.areaInteresse) {
      setError('Selecione a área de interesse.');
      setLoading(false);
      return;
    }
    if (formData.areaInteresse === OUTRA_AREA && formData.outraArea.trim().length < 2) {
      setError('Informe qual é a área de interesse.');
      setLoading(false);
      return;
    }
    const faltando = perguntasVaga.find((q) => !(respostas[q.id] || '').trim());
    if (faltando) {
      setError('Responda todas as perguntas da vaga escolhida.');
      setLoading(false);
      return;
    }
    if (!arquivo) {
      setError('Anexe seu currículo em PDF, DOC ou DOCX.');
      setLoading(false);
      return;
    }
    if (!formData.termoAceito) {
      setError('É necessário aceitar os termos de privacidade.');
      setLoading(false);
      return;
    }

    try {
      const ultimo = Number(localStorage.getItem('quattro_candidatura_ts') || 0);
      if (Date.now() - ultimo < 60_000) {
        setError('Aguarde um minuto antes de enviar outra candidatura.');
        setLoading(false);
        return;
      }
    } catch { /* navegador sem localStorage: segue */ }

    try {
      const ok = await saveCandidatura({
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        areaInteresse: formData.areaInteresse === OUTRA_AREA
          ? `${OUTRA_AREA}: ${formData.outraArea.trim()}`
          : formData.areaInteresse,
        vagaId: formData.vagaId,
        vagaTitulo: vagaSelecionada?.cargo || '',
        respostasVaga: perguntasVaga.map((q) => ({ id: q.id, pergunta: q.texto, resposta: (respostas[q.id] || '').trim() })),
        mensagem: formData.mensagem,
        termoAceito: formData.termoAceito,
        curriculo: arquivo,
      });
      if (ok) {
        void adicionarNaLista({
          tipo: 'contato',
          assunto: 'trabalhe_conosco',
          email: formData.email.trim(),
          nome: formData.nome.trim(),
        });
        try { localStorage.setItem('quattro_candidatura_ts', String(Date.now())); } catch { /* ignora */ }
        setSucesso(true);
        setFormData({ nome: '', email: '', telefone: '', areaInteresse: '', outraArea: '', vagaId: '', mensagem: '', termoAceito: false });
        setArquivo(null);
        setRespostas({});
      } else {
        setError('Não foi possível enviar sua candidatura. Verifique se o currículo é PDF, DOC ou DOCX (até 10MB), com nome simples, e tente novamente.');
      }
    } catch {
      setError('Falha na comunicação com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-zinc-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-sm space-y-5 sm:space-y-6 text-zinc-900">
      <div>
        <h3 className="text-lg font-bold text-zinc-950 font-['Montserrat'] mb-1">
          Envie sua Candidatura
        </h3>
        <p className="text-xs font-sans text-zinc-600">
          Preencha os dados abaixo e anexe seu currículo. Nossa equipe de RH avaliará seu perfil.
        </p>
      </div>

      {error && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-500 text-xs">
          <AlertCircle className="w-4.5 h-4.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {sucesso ? (
        <div className="bg-amber-500/10 border border-amber-500/30 p-6 rounded-2xl text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="text-base font-bold text-amber-600 font-['Montserrat']">Candidatura Recebida!</h3>
          <p className="text-xs font-sans text-zinc-700">
            Agradecemos o seu interesse em fazer parte da Quattro Construtora. Nossa equipe de RH avaliará seu perfil e entraremos em contato caso haja sinergia com nossas vagas.
          </p>
          <button
            type="button"
            onClick={() => setSucesso(false)}
            className="mt-2 text-xs text-amber-600 font-bold uppercase tracking-wider underline cursor-pointer"
          >
            Enviar outra candidatura
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          />

          <div>
            <label htmlFor="nome" className={LABEL_CLASS}>
              Nome Completo *
            </label>
            <input
              id="nome"
              name="nome"
              type="text"
              required
              placeholder="Ex: Roberto Silva"
              value={formData.nome}
              onChange={handleChange}
              className="career-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <div>
              <label htmlFor="email" className={LABEL_CLASS}>
                E-mail *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="seu@email.com.br"
                value={formData.email}
                onChange={handleChange}
                className="career-field"
              />
            </div>
            <div>
              <label htmlFor="telefone" className={LABEL_CLASS}>
                Telefone / WhatsApp *
              </label>
              <input
                id="telefone"
                name="telefone"
                type="tel"
                required
                placeholder="(11) 99999-9999"
                value={formData.telefone}
                onChange={handleChange}
                className="career-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="areaInteresse" className={LABEL_CLASS}>
              Área de Interesse *
            </label>
            <select
              id="areaInteresse"
              name="areaInteresse"
              required
              value={formData.areaInteresse}
              onChange={handleChange}
              className="career-field career-select"
            >
              {AREAS_INTERESSE.map((op) => (
                <option key={op.value} value={op.value} disabled={op.value === ''} className="bg-white text-zinc-900">
                  {op.label}
                </option>
              ))}
            </select>
          </div>

          {formData.areaInteresse === OUTRA_AREA && (
            <div>
              <label htmlFor="outraArea" className={LABEL_CLASS}>
                Qual área? *
              </label>
              <input
                id="outraArea"
                name="outraArea"
                type="text"
                required
                maxLength={OUTRA_AREA_MAX}
                placeholder="Digite a área de interesse"
                value={formData.outraArea}
                onChange={handleChange}
                className="career-field"
              />
            </div>
          )}

          <div>
            <label htmlFor="vagaId" className={LABEL_CLASS}>
              Vaga de Interesse
            </label>
            <select id="vagaId" name="vagaId" value={formData.vagaId} onChange={(e) => { setRespostas({}); handleChange(e); }} className="career-field career-select">
              <option value="" className="bg-white text-zinc-900">Banco de Talentos</option>
              {vagasOrdenadas.map((v) => (
                <option key={v.id} value={v.id} className="bg-white text-zinc-900">{v.cargo}{v.local ? ` — ${v.local}` : ''}</option>
              ))}
            </select>
          </div>

          {perguntasVaga.length > 0 && (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5 space-y-4">
              <p className="text-xs font-sans text-zinc-600">Algumas perguntas rápidas sobre esta vaga:</p>
              {perguntasVaga.map((q) => (
                <div key={q.id}>
                  <label htmlFor={`perg-${q.id}`} className={LABEL_CLASS}>{q.texto} *</label>
                  {q.tipo === 'sim_nao' ? (
                    <select id={`perg-${q.id}`} value={respostas[q.id] || ''} onChange={(e) => setRespostas((r) => ({ ...r, [q.id]: e.target.value }))} className="career-field career-select" required>
                      <option value="">Selecione...</option>
                      <option value="Sim">Sim</option>
                      <option value="Não">Não</option>
                    </select>
                  ) : (
                    <textarea id={`perg-${q.id}`} value={respostas[q.id] || ''} onChange={(e) => setRespostas((r) => ({ ...r, [q.id]: e.target.value }))} maxLength={1000} rows={2} className="career-field career-textarea" required />
                  )}
                </div>
              ))}
            </div>
          )}

          <div>
            <label htmlFor="mensagem" className={LABEL_CLASS}>
              Carta de Apresentação (Opcional)
            </label>
            <textarea
              id="mensagem"
              name="mensagem"
              rows={4}
              placeholder="Conte um pouco sobre sua experiência e o que te motiva a trabalhar com a gente..."
              value={formData.mensagem}
              onChange={handleChange}
              className="career-field career-textarea"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-amber-600 mb-1.5 font-['Montserrat']">
              Anexe seu Currículo *
            </label>
            <label
              htmlFor="curriculo"
              className="flex items-center gap-3 w-full bg-[#f8f9f6] border border-dashed border-zinc-300 hover:border-amber-500 rounded-xl px-4 min-h-12 py-2 text-sm font-sans text-zinc-600 cursor-pointer transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-amber-500 shrink-0" />
              <span className={arquivo ? 'truncate' : 'leading-snug'}>{arquivo ? arquivo.name : 'Escolher arquivo (PDF, DOC ou DOCX, até 10MB)'}</span>
            </label>
            <input
              id="curriculo"
              name="curriculo"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              required
              onChange={handleArquivo}
              className="sr-only"
            />
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <input
              type="checkbox"
              id="termoAceito"
              name="termoAceito"
              checked={formData.termoAceito}
              onChange={handleChange}
              className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
            />
            <label htmlFor="termoAceito" className="text-[11px] font-sans leading-tight cursor-pointer text-zinc-600">
              Concordo com o tratamento dos meus dados e currículo de acordo com a LGPD.
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="contact-btn-submit"
          >
            <span>{loading ? 'Enviando...' : 'Enviar Candidatura'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
};
