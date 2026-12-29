// src/pages/TrabalheConosco.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { CareerForm } from '../components/CareerForm';

const BENEFICIOS = [
  { titulo: 'Obras que desafiam', desc: 'Industrial, logística, corporativa e residencial.' },
  { titulo: 'Sempre aprendendo', desc: 'Capacitação técnica e de segurança.' },
  { titulo: 'Gente que respeita gente', desc: 'Mais de 15 anos de ética e respeito.' },
  { titulo: 'Cresça com a gente', desc: 'Oportunidade real de crescimento.' },
];

export const TrabalheConosco: React.FC = () => {
  return (
    <div className="w-full bg-[#f8f9f6] text-zinc-900 font-sans selection:bg-amber-500 selection:text-zinc-950 overflow-x-hidden">

      {/* 1. HERO SECTION */}
      <section className="relative w-full min-h-[85vh] flex items-center bg-zinc-950 text-white pt-36 md:pt-44 pb-16 overflow-hidden border-b border-zinc-800 font-['Montserrat',sans-serif]">
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
          <img
            src="/img/Amazon_Entrada.jpg"
            alt="Quattro Construtora - Trabalhe Conosco"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="absolute inset-y-0 left-0 w-full lg:w-7/12 bg-gradient-to-r from-zinc-950/90 via-zinc-950/60 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_right,black_60%,transparent_100%)] z-10 pointer-events-none" />

        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 relative z-20 flex flex-col justify-center">
          <div className="max-w-2xl space-y-6">
            <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-zinc-400 font-['Montserrat']">
              <Link to="/" className="hover:text-amber-500 transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              <span className="text-amber-500 font-bold">Trabalhe Conosco</span>
            </nav>

            <h1 className="text-[2.3rem] font-extrabold text-white uppercase tracking-tight leading-[1.12] font-['Montserrat']">
              FAÇA PARTE DO <br />
              <span className="bg-amber-500 text-zinc-950 px-3.5 py-1 rounded-md inline-block mt-2 font-black">
                NOSSO TIME
              </span>
            </h1>

            <p className="text-zinc-300 text-base md:text-lg font-normal leading-relaxed max-w-xl font-sans">
              Buscamos profissionais comprometidos com a excelência técnica para construir, junto com a gente, os próximos grandes projetos da Quattro Construtora.
            </p>
          </div>
        </div>
      </section>

      {/* 2. SEÇÃO PRINCIPAL: BENEFÍCIOS + FORMULÁRIO */}
      <section id="formulario-carreira" className="py-16 sm:py-24 bg-[#f8f9f6] border-b border-zinc-200/80 font-['Montserrat'] scroll-mt-24">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">

          {/* FORMULÁRIO ESQUERDA */}
          <div className="min-w-0 lg:col-span-7 flex flex-col justify-stretch">
            <CareerForm />
          </div>

          {/* BENEFÍCIOS DIREITA */}
          <div className="min-w-0 lg:col-span-5 lg:self-start lg:sticky lg:top-32 lg:pl-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
              Carreira na Quattro
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold leading-[1.12] tracking-tight text-zinc-950">
              Por que trabalhar<br />com a gente
            </h2>

            <ol className="mt-8 divide-y divide-zinc-200">
              {BENEFICIOS.map((b, idx) => (
                <li key={b.titulo} className="flex items-baseline gap-5 py-5 first:pt-0">
                  <span className="w-9 shrink-0 text-2xl font-extrabold tabular-nums text-amber-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold leading-snug text-zinc-950">{b.titulo}</h3>
                    <p className="mt-0.5 text-sm text-zinc-600 font-sans">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-2 pt-6 border-t border-zinc-200 text-sm text-zinc-600 font-sans leading-relaxed">
              Não encontrou uma vaga para você? Cadastre seu currículo em nosso <strong className="text-zinc-950 font-semibold">Banco de Talentos</strong> e quando surgir a oportunidade entraremos em contato com você!
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};

export default TrabalheConosco;
