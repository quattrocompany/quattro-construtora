// ============================================================================
// src/pages/Blog/BlogPost.tsx
// ============================================================================
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, User, Clock, Loader2 } from 'lucide-react';
import type { BlogPost as BlogPostType } from '../../types';
import { sanitizeHtml, formatarPost } from '../../utils/sanitizeHtml';
import { getPostsPublicados, formatarData } from '../../lib/blog';

export const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostType | null>(null);
  const [todos, setTodos] = useState<BlogPostType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPost = async () => {
      if (!slug) return;
      try {
        const lista = await getPostsPublicados();
        setTodos(lista);
        setPost(lista.find((p) => p.slug === slug) ?? null);
        window.scrollTo({ top: 0 });
      } catch (error) {
        console.error("Erro ao carregar o post:", error);
      } finally {
        setLoading(false);
      }
    };
    loadPost();
  }, [slug]);

  const fallback = (e: React.SyntheticEvent<HTMLImageElement>) => { const t = e.currentTarget; if (!t.dataset.fb) { t.dataset.fb = '1'; t.src = '/img/QuemSomos_3321.jpg'; } };

  if (loading) {
    return (
      <div className="w-full min-h-screen flex justify-center items-center">
        <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col justify-center items-center space-y-4">
        <h2 className="text-2xl font-bold text-zinc-900">Artigo não encontrado</h2>
        <Link to="/blog" className="text-amber-600 hover:underline">Voltar para o blog</Link>
      </div>
    );
  }

  const postDate = formatarData(post.date);
  const idx = todos.findIndex((p) => p.slug === post.slug);
  // lista vem do mais novo para o mais antigo: "anterior" = mais antigo, "próximo" = mais novo
  const proximo = idx > 0 ? todos[idx - 1] : null;
  const anterior = idx >= 0 && idx < todos.length - 1 ? todos[idx + 1] : null;
  const outros = todos.filter((p) => p.slug !== post.slug).slice(0, 4);
  const minutos = Math.max(1, Math.round(post.content.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length / 200));

  return (
    <div className="w-full bg-white text-zinc-900 font-['Inter',sans-serif]">
      <div className="relative pt-32 pb-28 lg:pt-44 lg:pb-40 bg-zinc-950 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={post.coverImage} onError={fallback} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-[900px] mx-auto px-6 text-center space-y-6">
          <Link to="/blog" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-500 hover:text-amber-400 transition-colors font-['Montserrat',sans-serif] mb-6">
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para o Blog</span>
          </Link>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">{post.title}</h1>
          {post.subtitle && <p className="max-w-[720px] mx-auto text-base md:text-xl text-zinc-300 font-light leading-relaxed">{post.subtitle}</p>}
          
          <div className="flex items-center justify-center gap-6 text-xs font-semibold text-zinc-400 font-['Montserrat',sans-serif] pt-6">
            <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-amber-500" /> {postDate}</span>
            <span className="flex items-center gap-2"><User className="w-4 h-4 text-amber-500" /> {post.author}</span>
            <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-amber-500" /> {minutos} min de leitura</span>
          </div>
        </div>
      </div>

      <section className="pb-16 md:pb-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <figure className="-mt-12 md:-mt-20 relative z-20 mb-12 md:mb-16">
            <img src={post.coverImage} onError={fallback} alt={post.title} className="w-full aspect-[21/9] object-cover rounded-3xl shadow-2xl shadow-zinc-900/20 ring-1 ring-black/5" />
          </figure>
        </div>
        <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-12 xl:gap-16 items-start">
          <div>
            <article>
              <div className="post-body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(formatarPost(post.content)) }} />
              <div className="mt-12 pt-8 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4 font-['Montserrat',sans-serif]">
                <span className="text-xs font-semibold text-zinc-500">Publicado em {postDate} por {post.author}</span>
                <Link to="/contato" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold uppercase tracking-widest px-6 py-3 rounded-full transition-colors">Fale com a Quattro <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </article>

            {(anterior || proximo) && (
              <nav aria-label="Navegação entre artigos" className="mt-10 grid sm:grid-cols-2 gap-4 font-['Montserrat',sans-serif]">
                {anterior ? (
                  <Link to={`/blog/${anterior.slug}`} className="group rounded-2xl bg-zinc-50 p-6 hover:bg-zinc-100 transition">
                    <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-amber-600"><ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Anterior</span>
                    <span className="block mt-2 text-sm font-extrabold text-zinc-900 leading-snug line-clamp-2">{anterior.title}</span>
                  </Link>
                ) : <span className="hidden sm:block" />}
                {proximo ? (
                  <Link to={`/blog/${proximo.slug}`} className="group rounded-2xl bg-zinc-50 p-6 hover:bg-zinc-100 transition sm:text-right">
                    <span className="flex items-center sm:justify-end gap-2 text-[11px] font-bold uppercase tracking-widest text-amber-600">Próximo <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
                    <span className="block mt-2 text-sm font-extrabold text-zinc-900 leading-snug line-clamp-2">{proximo.title}</span>
                  </Link>
                ) : <span className="hidden sm:block" />}
              </nav>
            )}
          </div>

          {outros.length > 0 && (
            <aside className="lg:sticky lg:top-28 space-y-6 font-['Montserrat',sans-serif] lg:pl-8 lg:border-l lg:border-zinc-200">
              <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-3"><span className="w-6 h-0.5 bg-amber-500" /> Mais artigos</h2>
              <ul className="space-y-6">
                {outros.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/blog/${p.slug}`} className="group block">
                      <img loading="lazy" decoding="async" src={p.coverImage} onError={fallback} alt="" className="w-full aspect-[16/10] rounded-2xl object-cover group-hover:opacity-90 transition-opacity" />
                      <span className="block mt-3">
                        <span className="block text-[11px] font-semibold text-zinc-400">{formatarData(p.date)}</span>
                        <span className="block mt-1 text-[13px] font-extrabold text-zinc-900 leading-snug line-clamp-2 group-hover:text-amber-600 transition-colors">{p.title}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/blog" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 hover:text-amber-500">
                Ver todos os artigos <ArrowRight className="w-4 h-4" />
              </Link>
            </aside>
          )}
        </div>
      </section>
    </div>
  );
};