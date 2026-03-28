// lib/utils.ts — Utilidades compartidas del proyecto VSL Generator
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Tipos principales
export type TipoContenido = 'vsl' | 'reel' | 'masterclass' | 'soap_opera';
export type MomentoPublicacion = 'manana' | 'tarde' | 'noche' | 'madrugada';
export type DuracionMasterclass = '1_hora' | '1_a_2_horas' | 'hasta_3_horas';

export interface DatosCliente {
  nombreNegocio: string;
  avatarObjetivo: string;
  problemasPrincipal: string;
  zonaGeografica: string;
  competidoresInfo: string;
  quejasComunes: string;
  propuestaUnica: string;  
  granPromesa?: string;
  garantia?: string;
  pruebaSocial?: string;
  tonoComunicacion?: string;
  objetivoComunicacion?: string; // Nuevo campo para dar flexibilidad
  queueId?: string;
  tipoContenido?: TipoContenido;
  momentoPublicacion?: MomentoPublicacion;
  // Campos específicos de Masterclass
  duracionMasterclass?: DuracionMasterclass;
  nichoMercado?: string;
  temaGHL?: string;
  novedadesGHL?: string;
  problemaAntiguo?: string;
  solucionTech?: string;
  ideasContenido?: string;
  mitoIndustria?: string;
  muroEmocional?: string;
  epifania?: string;
}

export interface HallazgoResearch {
  fuente: 'firecrawl' | 'google_maps' | 'ia_analisis';
  titulo: string;
  contenido: string;
  debilidades?: string[];
  doloresPrincipales?: string[];
  url?: string;
  extraccionEstructurada?: any;
}

export interface BloqueVSL {
  id: string;
  tipo: string; // Cambiado a string genérico para permitir estructuras 100% flexibles de IA
  titulo: string;
  texto: string;
  logicaConversion: string;
  anguloUsado: string;
  dolorAtacado: string;
  justificacionEducativa: string;
}

export interface GuionVSL {
  hookA: string;
  hookB: string;
  hookC: string;
  hookSeleccionado: 'A' | 'B' | 'C';
  bloques: BloqueVSL[];
}

export interface ProyectoVSL {
  id?: string;
  datosCliente: DatosCliente;
  guion?: GuionVSL;
  etapaActual: 'configuracion' | 'editor';
}

// Resultado de la auditoría interna Ouroboros
export interface ResultadoAuditoria {
  claridad: number;
  retencion: number;
  congruencia: number;
  promedioGeneral: number;
  bloquesDebiles: string[];
  sugerenciasMejora: Record<string, string>;
  iteracionesRefinamiento: number;
}

// Nombres amigables para tipos de bloque conocidos (fallback: mayúsculas dinámico)
export const NOMBRE_BLOQUE: Record<string, string> = {
  hook: '🎯 Hook de Apertura',
  problema: '😤 El Problema',
  agitacion: '🔥 Agitación',
  solucion: '✨ La Solución',
  prueba_social: '⭐ Prueba Social',
  credibilidad: '🏆 Credibilidad',
  oferta: '💎 La Oferta',
  garantia: '🛡️ La Garantía',
  cta: '🚀 Llamada a la Acción',
  contexto: '🌍 Contexto y Realidad',
  tension: '⚡ Tensión y Conflicto',
  epifania: '💡 Epifanía / Solución',
  moraleja: '🎓 Moraleja / Aprendizaje',
  abt_and: '🤝 Acuerdo (And)',
  abt_but: '💥 Disrupción (But)',
  abt_therefore: '🎯 Consecuencia (Therefore)',
  plf_intro: '🚀 Intro (La Oportunidad)',
  plf_historia: '📖 Historia (Save the Cat)',
  plf_contenido: '🧠 Contenido de Valor',
  plf_transicion: '🌉 Transición al Pitch',
  plf_pitch: '💰 Pitch de Masterclass',
  // Masterclass v2 — Modular Architecture
  mc_intro: '🚀 Intro + Gancho Insider',
  mc_dolor: '😤 Dolor y Mito del Nicho',
  mc_contraste: '⚡ Contraste: Manual vs GHL',
  mc_valor: '🧠 Mecanismo de Valor (GHL)',
  mc_roi: '💰 Casos Clínicos / ROI',
  mc_workshop: '🛠️ Workshop Interactivo',
  mc_faq: '❓ FAQ Anticipadas',
  mc_deepdive: '🔬 Deep Dive Técnico',
  mc_comunidad: '🎙️ Panel de Comunidad',
  mc_cierre: '🎯 Cierre + Open Loop',
  // Soap Opera Sequence
  soap_1: '📧 Día 1: El Escenario (Drama)',
  soap_2: '📧 Día 2: Historia y El Muro',
  soap_3: '📧 Día 3: La Epifanía (Solución)',
  soap_4: '📧 Día 4: Beneficio Oculto',
  soap_5: '📧 Día 5: Urgencia / CTA Final',
};

// Colores de badge por tipo de bloque (fallback a gris si no existe)
export const COLOR_BLOQUE: Record<string, string> = {
  hook: 'bg-[#4A90D9]/20 text-[#60A5FA] border-[#4A90D9]/30',
  problema: 'bg-orange-950/30 text-orange-400 border-orange-800/30',
  agitacion: 'bg-red-950/30 text-red-400 border-red-800/30',
  solucion: 'bg-emerald-950/30 text-emerald-400 border-emerald-800/30',
  prueba_social: 'bg-yellow-950/30 text-yellow-400 border-yellow-800/30',
  credibilidad: 'bg-blue-950/30 text-blue-400 border-blue-800/30',
  oferta: 'bg-purple-950/30 text-purple-400 border-purple-800/30',
  garantia: 'bg-cyan-950/30 text-cyan-400 border-cyan-800/30',
  cta: 'bg-[#4A90D9]/30 text-[#FF6677] border-[#4A90D9]/50',
  contexto: 'bg-slate-950/30 text-slate-400 border-slate-800/30',
  tension: 'bg-rose-950/30 text-rose-400 border-rose-800/30',
  epifania: 'bg-amber-950/30 text-amber-400 border-amber-800/30',
  moraleja: 'bg-indigo-950/30 text-indigo-400 border-indigo-800/30',
  abt_and: 'bg-teal-950/30 text-teal-400 border-teal-800/30',
  abt_but: 'bg-red-950/30 text-red-500 border-red-800/30',
  abt_therefore: 'bg-green-950/30 text-green-400 border-green-800/30',
  plf_intro: 'bg-indigo-950/30 text-indigo-400 border-indigo-800/30',
  plf_historia: 'bg-fuchsia-950/30 text-fuchsia-400 border-fuchsia-800/30',
  plf_contenido: 'bg-teal-950/30 text-emerald-400 border-emerald-800/30',
  plf_transicion: 'bg-amber-950/30 text-amber-400 border-amber-800/30',
  plf_pitch: 'bg-purple-950/30 text-purple-400 border-purple-800/30',
  // Masterclass v2
  mc_intro: 'bg-sky-950/30 text-sky-400 border-sky-800/30',
  mc_dolor: 'bg-rose-950/30 text-rose-400 border-rose-800/30',
  mc_contraste: 'bg-amber-950/30 text-amber-400 border-amber-800/30',
  mc_valor: 'bg-emerald-950/30 text-emerald-400 border-emerald-800/30',
  mc_roi: 'bg-green-950/30 text-green-400 border-green-800/30',
  mc_workshop: 'bg-violet-950/30 text-violet-400 border-violet-800/30',
  mc_faq: 'bg-orange-950/30 text-orange-400 border-orange-800/30',
  mc_deepdive: 'bg-cyan-950/30 text-cyan-400 border-cyan-800/30',
  mc_comunidad: 'bg-fuchsia-950/30 text-fuchsia-400 border-fuchsia-800/30',
  mc_cierre: 'bg-red-950/30 text-red-400 border-red-800/30',
  // Soap Opera
  soap_1: 'bg-rose-950/30 text-rose-400 border-rose-800/30',
  soap_2: 'bg-orange-950/30 text-orange-400 border-orange-800/30',
  soap_3: 'bg-emerald-950/30 text-emerald-400 border-emerald-800/30',
  soap_4: 'bg-cyan-950/30 text-cyan-400 border-cyan-800/30',
  soap_5: 'bg-red-950/30 text-red-500 border-red-800/30',
};
