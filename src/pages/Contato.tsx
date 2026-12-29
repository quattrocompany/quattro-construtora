// src/pages/Contato.tsx
import { useImagens } from '../lib/siteContent';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, HelpCircle, ChevronRight, ArrowRight, Briefcase } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { FAQS_PADRAO, getFaqs, type FaqPublico } from '../lib/faq';
import { useContato, hrefTelefone, hrefMapa } from '../lib/siteContent';
import type { ContatoInfo } from '../data/siteDefaults';
import { listarVagasDivulgadas, type VagaDivulgada } from '../lib/vagasConecta';

const montarCanais = (c: ContatoInfo) => [
  { icon: Phone, titulo: 'Telefone Comercial', info: c.comercialPhone, sub: '', href: hrefTelefone(c.comercialPhone) as string | null },
  { icon: Mail, titulo: 'E-mail Institucional', info: c.comercialEmail, sub: 'Resposta média em até 24h úteis', href: `mailto:${c.comercialEmail}` as string | null },
  { icon: MapPin, titulo: 'Sede Administrativa', info: c.enderecoLinha1, sub: c.enderecoLinha2, href: hrefMapa(c) as string | null },
  { icon: Clock, titulo: 'Horário de Atendimento', info: c.horario, sub: '', href: null as string | null },
];

export const Contato: React.FC = () => {
  const img = useImagens();
  const contato = useContato();
  const CANAIS_DIRETOS = montarCanais(contato);
  // Perguntas marcadas em /admin > Contato como "Mostrar também na página Contato".
  const [faqs, setFaqs] = useState<FaqPublico[]>(FAQS_PADRAO);
  const [vagas, setVagas] = useState<VagaDivulgada[]>([]);
  useEffect(() => { listarVagasDivulgadas('construtora').then((v) => setVagas([...v].sort((a, b) => a.cargo.localeCompare(b.cargo, 'pt-BR')))); }, []);
  useEffect(() => {
    getFaqs().then(setFaqs);
  }, []);
  const faqsContato = faqs.filter((f) => f.destaque);

  return (
    <div className="w-full bg-[#f8f9f6] text-zinc-900 font-sans selection:bg-amber-500 selection:text-zinc-950 overflow-x-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full min-h-[85vh] flex items-center bg-zinc-950 text-white pt-36 md:pt-44 pb-16 overflow-hidden border-b border-zinc-800 font-['Montserrat',sans-serif]">
        {/* MÍDIA DE FUNDO FULL WIDTH */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
          <img
            src={img.bannerContato}
            alt="Quattro Construtora - Atendimento"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* LAYER BLUR EM TODA A ALTURA DO HERO */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-7/12 bg-gradient-to-r from-zinc-950/90 via-zinc-950/60 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_right,black_60%,transparent_100%)] z-10 pointer-events-none" />

        {/* CONTEÚDO */}
        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 relative z-20 flex flex-col justify-center">
          <div className="max-w-2xl space-y-6">
            <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-zinc-400 font-['Montserrat']">
              <Link to="/" className="hover:text-amber-500 transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              <span className="text-amber-500 font-bold">Contato</span>
            </nav>

            <h1 className="text-[2.3rem] font-extrabold text-white uppercase tracking-tight leading-[1.12] font-['Montserrat']">
              FALE COM A NOSSA <br />
              <span className="bg-amber-500 text-zinc-950 px-3.5 py-1 rounded-md inline-block mt-2 font-black">
                EQUIPE TÉCNICA
              </span>
            </h1>

            <p className="text-zinc-300 text-base md:text-lg font-normal leading-relaxed max-w-xl font-sans">
              Estamos prontos para atender suas demandas de novos projetos, dúvidas operacionais, parcerias comerciais ou atendimento comunitário.
            </p>

          </div>
        </div>
      </section>

      {/* 2. SEÇÃO PRINCIPAL DE CONTATO E FORMULÁRIO (SIMETRIA 1:1 EM ALTURA) */}
      <section id="formulario" className="py-16 sm:py-24 bg-[#f8f9f6] border-b border-zinc-200/80 font-['Montserrat']">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* FORMULÁRIO ESQUERDA */}
          <div className="min-w-0 lg:col-span-7 flex flex-col justify-stretch">
            <LeadForm showSubjectSelect={true} />
          </div>

          {/* CANAIS DIREITA (EXPANDIDO PARA ALINHAR PERFEITAMENTE COM O FORMULÁRIO DA ESQUERDA) */}
          <div className="min-w-0 lg:col-span-5 flex flex-col h-full justify-between">
            <div className="space-y-2 pb-2">
              <span className="inline-block bg-amber-500 text-zinc-950 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-md w-fit font-['Montserrat']">
                Atendimento Direto
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-950 font-['Montserrat'] leading-[1.12] tracking-tight">
                Outras Formas de Contato
              </h2>
            </div>

            <dl className="mt-6 flex-1 flex flex-col justify-between divide-y divide-zinc-200 border-y border-zinc-200">
              {CANAIS_DIRETOS.map((canal, idx) => {
                const CanalIcon = canal.icon;
                return (
                  <div key={idx} className="flex-1 flex flex-col justify-center py-5 sm:py-6">
                    <dt className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-amber-600 font-['Montserrat']">
                      <CanalIcon className="w-4 h-4" strokeWidth={2.2} />
                      {canal.titulo}
                    </dt>
                    <dd className="mt-1.5">
                      {canal.href ? (
                        <a
                          href={canal.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-2 text-sm sm:text-base xl:text-lg font-extrabold [overflow-wrap:anywhere] text-zinc-950 hover:text-amber-600 transition-colors font-['Montserrat'] leading-snug break-words"
                        >
                          {canal.info}
                          <ArrowRight className="w-5 h-5 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                        </a>
                      ) : (
                        <p className="text-sm sm:text-base xl:text-lg font-extrabold [overflow-wrap:anywhere] text-zinc-950 font-['Montserrat'] leading-snug">
                          {canal.info}
                        </p>
                      )}
                      {canal.sub && (
                        <p className="mt-1 text-xs text-zinc-500 font-sans leading-normal">
                          {canal.sub}
                        </p>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

        </div>
      </section>

      {/* 3. PERGUNTAS FREQUENTES */}
      <section id="trabalhe-conosco" className="py-20 sm:py-28 bg-zinc-950 text-white border-b border-zinc-800 font-['Montserrat']">
        <div className="max-w-[1200px] mx-auto px-6 md:px-12 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-20 items-start">
          <div className="space-y-6 lg:sticky lg:top-32">
            <span className="inline-block bg-amber-500 text-zinc-950 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-md w-fit">Trabalhe Conosco</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.1] tracking-tight">Faça parte<br />do nosso time</h2>
            <p className="text-sm sm:text-base text-zinc-400 font-sans leading-relaxed max-w-md">
              Veja as vagas abertas e candidate-se. Não encontrou a sua? Cadastre seu currículo no Banco de Talentos.
            </p>
            <Link to="/trabalhe-conosco#formulario-carreira" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold uppercase tracking-wider transition-all">
              <span>Enviar currículo</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2 flex items-center gap-3"><span className="w-6 h-0.5 bg-amber-500" /> Vagas disponíveis</h3>
            {vagas.length === 0 ? (
              <p className="py-8 text-sm text-zinc-400 font-sans border-t border-zinc-800">
                No momento não há vagas abertas. Envie seu currículo para o Banco de Talentos e entraremos em contato quando surgir uma oportunidade.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
                {vagas.map((v) => (
                  <li key={v.id}>
                    <Link to={`/trabalhe-conosco?vaga=${v.id}#formulario-carreira`} className="group flex items-center gap-5 py-5 hover:bg-white/[0.03] px-2 -mx-2 rounded-xl transition-colors">
                      <span className="w-11 h-11 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0"><Briefcase className="w-5 h-5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base sm:text-lg font-extrabold leading-snug group-hover:text-amber-400 transition-colors">{v.cargo}</span>
                        <span className="block text-xs text-zinc-500 font-sans mt-1">{[v.area, v.local].filter(Boolean).join(' · ')}</span>
                      </span>
                      <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-zinc-400 group-hover:text-amber-400 transition-colors">Candidatar-se</span>
                      <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-1 transition" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-white border-b border-zinc-200/80 font-['Montserrat']">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block bg-amber-500 text-zinc-950 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-md w-fit font-['Montserrat']">
              Esclarecimentos Rápidos
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-zinc-950 font-['Montserrat'] leading-[1.12] tracking-tight">
              Tem alguma dúvida? Veja nossa página de FAQ
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {faqsContato.map((faq, idx) => (
              <div key={idx} className="bg-[#f8f9f6] border border-zinc-200/80 p-7 sm:p-8 rounded-3xl space-y-3 shadow-xs hover:border-amber-500/50 hover:bg-white hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-2 text-amber-600 font-['Montserrat']">
                  <HelpCircle className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">Dúvida Frequente</span>
                </div>
                <h3 className="text-base font-bold text-zinc-950 font-['Montserrat'] leading-snug">{faq.pergunta}</h3>
                <p className="text-xs sm:text-sm text-zinc-600 font-sans leading-relaxed">{faq.resposta}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <Link
              to="/duvidas-frequentes"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-amber-500/10 font-['Montserrat']"
            >
              <span>Saiba Mais</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Contato;