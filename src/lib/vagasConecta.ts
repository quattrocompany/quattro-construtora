import { collection, getDocs, query, where } from 'firebase/firestore';
import { dbConecta } from '../firebase';

export interface PerguntaVaga { id: string; texto: string; tipo: 'sim_nao' | 'texto'; }
export interface VagaDivulgada { id: string; cargo: string; area: string; local: string; perguntas: PerguntaVaga[]; }

/** Vagas ativas marcadas no Quattro Conecta (Vagas e Carreira) para divulgação neste site. */
export async function listarVagasDivulgadas(site: 'inc' | 'construtora'): Promise<VagaDivulgada[]> {
  try {
    const snap = await getDocs(query(collection(dbConecta, 'vagas_internas'), where('divulgar', '==', true), where('status', '==', 'ativo')));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }))
      .filter((v) => Array.isArray(v.divulgarSites) && v.divulgarSites.includes(site))
      .map((v) => ({
        id: v.id, cargo: String(v.cargo || ''), area: String(v.area || ''), local: String(v.local || ''),
        // Perguntas específicas cadastradas na vaga (até 6). A resposta esperada/eliminatória fica só no Conecta.
        perguntas: (Array.isArray(v.perguntas) ? v.perguntas : [])
          .filter((q: any) => q && String(q.texto || '').trim())
          .slice(0, 6)
          .map((q: any, i: number) => ({ id: String(q.id || `p${i + 1}`).slice(0, 10), texto: String(q.texto).slice(0, 300), tipo: q.tipo === 'texto' ? 'texto' : 'sim_nao' })),
      }));
  } catch {
    return []; // sem vagas ou sem conexão: o formulário segue só com a opção geral
  }
}
