'use client';
// app/page.tsx — Página principal del VSL Generator Pro
import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScriptBlock } from '@/components/ScriptBlock';
import { HookVariants } from '@/components/HookVariants';
import { AuditBadge } from '@/components/AuditBadge';
import { ThemeToggle } from '@/components/ThemeToggle';
import { TeleprompterModal } from '@/components/TeleprompterModal';
import { BlueprintVisualizer } from '@/components/BlueprintVisualizer';
import { ExportTemplate } from '@/components/ExportTemplate';
import { useSearchParams } from 'next/navigation';
import {
  Sparkles, Settings, FileText, Wand2,
  Download, Copy, PlayCircle, Loader2, ChevronRight,
  ListTodo, Send, MonitorPlay, LayoutTemplate
} from 'lucide-react';
import type { DatosCliente, BloqueVSL, ResultadoAuditoria } from '@/lib/utils';

// ─── Estado inicial ────────────────────────────────────────────────────────────
const DATOS_INICIALES: DatosCliente = {
  nombreNegocio: '',
  avatarObjetivo: '',
  problemasPrincipal: '',
  zonaGeografica: '',
  competidoresInfo: '',
  quejasComunes: '',
  propuestaUnica: '',
  pruebaSocial: '',
  tipoContenido: 'reel',
  momentoPublicacion: 'tarde',
};

type EtapaApp = 'configuracion' | 'editor';

// ─── Componente principal ──────────────────────────────────────────────────────
export default function VslGeneratorPage() {
  const [pestanaActiva, setPestanaActiva] = useState<EtapaApp>('configuracion');
  const [datosCliente, setDatosCliente] = useState<DatosCliente>(DATOS_INICIALES);
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [hooks, setHooks] = useState<{
    hookA: { texto: string; angulo: string; dolor_atacado?: string; por_que_funciona: string; justificacion_educativa?: string };
    hookB: { texto: string; angulo: string; dolor_atacado?: string; por_que_funciona: string; justificacion_educativa?: string };
    hookC: { texto: string; angulo: string; dolor_atacado?: string; por_que_funciona: string; justificacion_educativa?: string };
  } | null>(null);
  const [hookSeleccionado, setHookSeleccionado] = useState<'A' | 'B' | 'C'>('A');
  const [bloques, setBloques] = useState<BloqueVSL[]>([]);
  const [isGenerandoVSL, setIsGenerandoVSL] = useState(false);
  const [bloqueRegenerando, setBloqueRegenerando] = useState<string | null>(null);
  const [auditoria, setAuditoria] = useState<ResultadoAuditoria | null>(null);

  // ─── Proceso de Generación VSL ────────────────────────────────────────────────
  const generarGuionTotal = useCallback(async () => {
    if (!datosCliente.nombreNegocio) return;
    setIsGenerandoVSL(true);

    try {
      let endpointHooks: string | null = '/api/generate/hooks';
      let endpointGuion = '/api/generate/vsl';

      if (datosCliente.tipoContenido === 'reel') {
        endpointHooks = null; 
        endpointGuion = '/api/generate/reels';
      } else if (datosCliente.tipoContenido === 'masterclass') {
        endpointHooks = null;
        endpointGuion = '/api/generate/masterclass';
      } else if (datosCliente.tipoContenido === 'soap_opera') {
        endpointHooks = null;
        endpointGuion = '/api/generate/soap_opera';
      }

      // 1. Generar Guion Principal
      const promises = [
        fetch(endpointGuion, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ datosCliente }),
        })
      ];

      // 2. Generar Hooks si aplica
      if (endpointHooks) {
        promises.push(
          fetch(endpointHooks, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ datosCliente }),
          })
        );
      }

      const responses = await Promise.all(promises);
      const vslData = await responses[0].json();

      if (endpointHooks && responses.length > 1) {
        const hooksData = await responses[1].json();
        if (hooksData.exito) {
          setHooks(hooksData.hooks);
        }
      } else {
        setHooks(null);
      }

      if (vslData.exito) {
        setBloques(vslData.bloques);
        if (vslData.auditoria) setAuditoria(vslData.auditoria);
        setPestanaActiva('editor');
      }
    } catch (error) {
      console.error('Error general generando VSL:', error);
    } finally {
      setIsGenerandoVSL(false);
    }
  }, [datosCliente]);



  const actualizarBloque = (id: string, nuevoTexto: string) => {
    setBloques(prev => prev.map(b => b.id === id ? { ...b, texto: nuevoTexto } : b));
  };

  const regenerarBloque = async (bloque: BloqueVSL) => {
    setBloqueRegenerando(bloque.id);
    try {
      const res = await fetch('/api/generate/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bloqueOriginal: bloque,
          datosCliente,
        }),
      });
      const data = await res.json();
      if (data.exito && data.bloque) {
        setBloques(prev => prev.map(b =>
          b.id === bloque.id ? data.bloque : b
        ));
      }
    } catch (error) {
      console.error('Error al regenerar bloque:', error);
    } finally {
      setBloqueRegenerando(null);
    }
  };

  // ─── Exportar guion completo ─────────────────────────────────────────────────
  const exportarGuion = () => {
    const hookActual = hooks
      ? (hookSeleccionado === 'A' ? hooks.hookA : hookSeleccionado === 'B' ? hooks.hookB : hooks.hookC)
      : null;

    const contenido = [
      `# Guion VSL — ${datosCliente.nombreNegocio}`,
      `Generado con VSL Generator Pro\n`,
      hooks && hookActual ? `## 🎯 HOOK (Variante ${hookSeleccionado})\n\n${hookActual.texto}\n\n---\n` : '',
      ...bloques.map(b => `## ${b.titulo}\n\n${b.texto}\n\n> **Lógica de conversión:** ${b.logicaConversion}\n\n---`),
    ].join('\n');

    const blob = new Blob([contenido], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vsl-${datosCliente.nombreNegocio.replace(/\s+/g, '-').toLowerCase()}.md`;
    a.click();
  };

  // ─── Exportar PDF Avanzado ──────────────────────────────────────────────────
  const exportarPDFFinal = async () => {
    setIsExporting(true);
    try {
      // Importación dinámica para evitar errores SSR
      const html2pdf = (await import('html2pdf.js')).default;
      
      const element = document.getElementById('pdf-export-content-wrapper');
      if (!element) throw new Error('Contenedor PDF no encontrado');
      
      // Hacemos visible temporalmente para que html2pdf lo pueda rasterizar bien
      element.style.display = 'block';
      
      const opt = {
        margin:       0,
        filename:     `VSL-Blueprint-${datosCliente.nombreNegocio?.replace(/\s+/g, '-') || 'Cliente'}.pdf`,
        image:        { type: 'jpeg' as const, quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, backgroundColor: '#0A0A0B' },
        jsPDF:        { unit: 'px', format: [1200, 1600] as [number, number], orientation: 'portrait' as const }
      };

      await html2pdf().set(opt).from(element).save();
      
      element.style.display = 'none';
      
    } catch (e) {
      console.error('Error generando PDF:', e);
      alert('Hubo un error al generar el PDF. Revisa la consola.');
    } finally {
      setIsExporting(false);
    }
  };

  const copiarTodoElGuion = async () => {
    const hookActual = hooks
      ? (hookSeleccionado === 'A' ? hooks.hookA : hookSeleccionado === 'B' ? hooks.hookB : hooks.hookC)
      : null;

    const texto = [
      hookActual ? `HOOK:\n${hookActual.texto}\n\n---\n` : '',
      ...bloques.map(b => `${b.titulo.toUpperCase()}:\n${b.texto}\n`),
    ].join('\n');

    await navigator.clipboard.writeText(texto);
  };

  const camposCompletos = !!datosCliente.nombreNegocio && 
    (datosCliente.tipoContenido === 'masterclass' ? (!!datosCliente.nichoMercado && !!datosCliente.temaGHL) : (!!datosCliente.avatarObjetivo && !!datosCliente.problemasPrincipal)) &&
    (datosCliente.tipoContenido === 'masterclass' ? true : !!datosCliente.zonaGeografica);

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/90 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img 
              src="/logo.png" 
              alt="ad MediaSolution Logo" 
              className="h-7 w-auto object-contain dark:drop-shadow-[0_0_20px_rgba(56,189,248,0.6)]" 
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-foreground/30 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">SISTEMA ACTIVO</span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex justify-center mb-10 w-full mx-auto relative z-10">
          <div className="flex w-full items-center p-1.5 glass-card rounded-2xl premium-border shadow-2xl">
            {[
              { value: 'configuracion', icon: Settings, label: 'Configuración' },
              { value: 'editor', icon: FileText, label: 'Editor de Guiones' },
            ].map(({ value, icon: Icono, label }) => {
              const isActive = pestanaActiva === value;
              return (
                <button
                  key={value}
                  onClick={() => setPestanaActiva(value as EtapaApp)}
                  className={`
                    flex-1 flex flex-col md:flex-row items-center justify-center gap-1.5 md:gap-2.5 py-3 md:py-4 px-2 rounded-[14px] text-xs md:text-sm font-bold transition-all duration-300 outline-none
                    ${isActive 
                      ? 'text-foreground bg-muted/80 shadow-sm border border-border blue-glow' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/30 border border-transparent'
                    }
                  `}
                >
                  <Icono size={18} className={isActive ? 'text-primary' : 'text-current'} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>


        {/* ── TAB 1: Configuración ─────────────────────────────────────────── */}
        {pestanaActiva === 'configuracion' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              {/* Hero intro */}
              <div className="glass-card premium-border rounded-2xl bg-gradient-to-br from-background/80 to-card/80 p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Wand2 size={20} className="text-primary" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-foreground mb-1">
                      Generador de Guiones Maestros
                    </h1>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Completa los datos de tu cliente. El sistema va a investigar a tu competencia en internet,
                      detectar sus puntos débiles, y generar un guion con ángulos psicológicos específicos.
                    </p>
                  </div>
                </div>
              </div>

              {/* Selectores Estratégicos Superiores */}
              <div className="glass-card rounded-xl p-5 premium-border shadow-md mb-4 relative z-10">
                <div className="flex flex-col md:flex-row gap-6">
                  
                  {/* Selector de Tipo de Contenido */}
                  <div className="flex-1 space-y-2">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 mb-2">
                      <span className="w-1 h-3 bg-primary rounded-full" />
                      Tipo de Formato
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {[
                        { val: 'reel', label: '📱 Short/Reel Algorítmico' },
                        { val: 'masterclass', label: '🎓 Masterclass' }
                      ].map(tipo => (
                        <button
                          key={tipo.val}
                          type="button"
                          onClick={() => {
                            setDatosCliente(d => ({ 
                              ...d, 
                              tipoContenido: tipo.val as any,
                              nombreNegocio: tipo.val === 'masterclass' ? 'AD Media Solution' : (d.nombreNegocio === 'AD Media Solution' ? '' : d.nombreNegocio)
                            }));
                          }}
                          className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                            (datosCliente.tipoContenido || 'reel') === tipo.val
                              ? 'bg-primary/15 border-primary/60 text-foreground blue-glow shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                              : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                          }`}
                        >
                          {tipo.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selector de Cronobiología / Duración */}
                  <AnimatePresence>
                    {datosCliente.tipoContenido === 'reel' && (
                      <motion.div 
                        initial={{ opacity: 0, width: 0 }} 
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="flex-1 space-y-2"
                      >
                        <Label className="text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                          <span className="w-1 h-3 bg-rose-500 rounded-full" />
                          Cronobiología (Hora de Publicación)
                        </Label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { val: 'manana', label: '🌅 Mañana (Directo/Inspiracional)' },
                            { val: 'tarde', label: '☀️ Tarde (Contraste/Competencia)' },
                            { val: 'noche', label: '🌙 Noche (Reflexión/Comunidad)' },
                            { val: 'madrugada', label: '🦉 3 AM (Secreto/Revelación)' }
                          ].map(tiempo => (
                            <button
                              key={tiempo.val}
                              type="button"
                              onClick={() => setDatosCliente(d => ({ ...d, momentoPublicacion: tiempo.val as any }))}
                              className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                                (datosCliente.momentoPublicacion || 'tarde') === tiempo.val
                                  ? 'bg-rose-500/10 border-rose-500/50 text-foreground shadow-[0_0_10px_rgba(244,63,94,0.1)]'
                                  : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                              }`}
                            >
                              {tiempo.label}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                    {datosCliente.tipoContenido === 'masterclass' && (
                      <motion.div 
                        initial={{ opacity: 0, width: 0 }} 
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="flex-1 space-y-2"
                      >
                        <Label className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                          <span className="w-1 h-3 bg-amber-500 rounded-full" />
                          Duración de la Masterclass
                        </Label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {[
                            { val: '1_hora', label: '⏱️ 1 Hora' },
                            { val: '1_a_2_horas', label: '⏳ 1 - 2 Horas' },
                            { val: 'hasta_3_horas', label: '🕰️ Hasta 3 Horas' }
                          ].map(tiempo => (
                            <button
                              key={tiempo.val}
                              type="button"
                              onClick={() => setDatosCliente(d => ({ ...d, duracionMasterclass: tiempo.val as any }))}
                              className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                                (datosCliente.duracionMasterclass || '1_hora') === tiempo.val
                                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.15)]'
                                  : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                              }`}
                            >
                              {tiempo.label}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                </div>
              </div>

              {/* Formulario de 2 columnas en desktop */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Columna izquierda */}
                <div className="space-y-4">
                  <div className="glass-card rounded-xl p-5 space-y-4 premium-border">
                    <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <span className="w-1 h-3 bg-primary rounded-full" />
                      Datos del negocio
                    </h2>

                    <div className="space-y-1.5">
                      <Label className="text-xs text-foreground/60">Nombre del negocio / producto *</Label>
                      <Input
                        value={datosCliente.nombreNegocio}
                        onChange={e => setDatosCliente(d => ({ ...d, nombreNegocio: e.target.value }))}
                        disabled={datosCliente.tipoContenido === 'masterclass'}
                        placeholder="Ej: Miami Auto Repair"
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 disabled:opacity-60 disabled:cursor-not-allowed"
                      />
                    </div>

                    {datosCliente.tipoContenido !== 'masterclass' && (
                      <div className="space-y-1.5">
                        <Label className="text-xs text-foreground/60">Zona geográfica *</Label>
                        <Input
                          value={datosCliente.zonaGeografica}
                          onChange={e => setDatosCliente(d => ({ ...d, zonaGeografica: e.target.value }))}
                          placeholder="Ej: Miami, FL"
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label className="text-xs text-foreground/60">Mecanismo Único de Solución (Por qué tu método funciona) *</Label>
                      <Textarea
                        value={datosCliente.propuestaUnica}
                        onChange={e => setDatosCliente(d => ({ ...d, propuestaUnica: e.target.value }))}
                        placeholder="Ej: Diagnóstico con IA + Video en tiempo real que garantiza precisión absoluta."
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[80px] resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs text-foreground/60">La Gran Promesa (El resultado irresistible) *</Label>
                      <Textarea
                        value={datosCliente.granPromesa || ''}
                        onChange={e => setDatosCliente(d => ({ ...d, granPromesa: e.target.value }))}
                        placeholder="Ej: Reparamos tu auto en 48hs o no pagas la mano de obra."
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[70px] resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs text-foreground/60">Prueba social (testimonios, números)</Label>
                      <Textarea
                        value={datosCliente.pruebaSocial || ''}
                        onChange={e => setDatosCliente(d => ({ ...d, pruebaSocial: e.target.value }))}
                        placeholder="Ej: +200 clientes satisfechos, 4.9★ en Google, 10 años en el mercado"
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[70px] resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs text-foreground/60">Garantía / Inversión de Riesgo</Label>
                      <Textarea
                        value={datosCliente.garantia || ''}
                        onChange={e => setDatosCliente(d => ({ ...d, garantia: e.target.value }))}
                        placeholder="Ej: Garantía total por 12 meses. Si vuelve a fallar, te devolvemos el dinero."
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[70px] resize-none"
                      />
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <Label className="text-xs text-sky-400 font-semibold flex items-center gap-1.5 uppercase tracking-widest mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                        Objetivo Principal del Guion
                      </Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { val: 'Venta Directa / Conversión', label: '💰 Venta / Conversión' },
                          { val: 'Generar Comunidad y Lealtad', label: '🤝 Comunidad y Lealtad' },
                          { val: 'Educar y Construir Autoridad', label: '🎓 Educación / Autoridad' },
                          { val: 'Historia de Superación e Inspiración', label: '📖 Historia / Conexión' }
                        ].map(obj => (
                          <button
                            key={obj.label}
                            type="button"
                            onClick={() => setDatosCliente(d => ({ ...d, objetivoComunicacion: obj.val }))}
                            className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                              (datosCliente.objetivoComunicacion || 'Venta Directa / Conversión') === obj.val
                                ? 'bg-sky-500/10 border-sky-500/50 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.3)]'
                                : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                            }`}
                          >
                            {obj.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-foreground/60">Tono de Comunicación</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { val: '', label: 'Directo y casual' },
                          { val: 'Empático, cercano, comprensivo y suave', label: 'Empático y cercano' },
                          { val: 'Agresivo, urgente, retador y directo al grano', label: 'Agresivo y urgente' },
                          { val: 'Educativo, técnico, paciente y analítico', label: 'Educativo y analítico' }
                        ].map(tone => (
                          <button
                            key={tone.label}
                            type="button"
                            onClick={() => setDatosCliente(d => ({ ...d, tonoComunicacion: tone.val }))}
                            className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                              (datosCliente.tonoComunicacion || '') === tone.val
                                ? 'bg-primary/10 border-primary/50 text-foreground blue-glow'
                                : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                            }`}
                          >
                            {tone.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna derecha */}
                <div className="space-y-4">
                  <div className="glass-card rounded-xl p-5 space-y-4 premium-border">
                    <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <span className="w-1 h-3 bg-primary rounded-full" />
                      {datosCliente.tipoContenido === 'masterclass' ? 'Segmentación GHL y Novedades' : 'Avatar y problema'}
                    </h2>

                    {datosCliente.tipoContenido !== 'masterclass' ? (
                      <>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-foreground/60">Público objetivo (avatar) *</Label>
                          <Textarea
                            value={datosCliente.avatarObjetivo}
                            onChange={e => setDatosCliente(d => ({ ...d, avatarObjetivo: e.target.value }))}
                            placeholder="Ej: Dueños de autos de clase media, 30-55 años, poco tiempo libre, desconfían de los talleres"
                            className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[90px] resize-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs text-foreground/60">Problema principal que resuelves *</Label>
                          <Textarea
                            value={datosCliente.problemasPrincipal}
                            onChange={e => setDatosCliente(d => ({ ...d, problemasPrincipal: e.target.value }))}
                            placeholder="Ej: Los talleres tradicionales cobran de más, no dan presupuestos claros y tardan semanas"
                            className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[90px] resize-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-2">
                          <Label className="text-xs text-foreground/60">Nicho de Mercado (Cliente GHL) *</Label>
                          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                            {['Agencias Digitales', 'Finanzas/Seguros', 'Bienes Raíces', 'Clínicas/Salud', 'Ecommerce', 'General'].map(nicho => (
                              <button
                                key={nicho} type="button"
                                onClick={() => setDatosCliente(d => ({ 
                                  ...d, 
                                  nichoMercado: nicho, 
                                  avatarObjetivo: `Dueños de negocios y tomadores de decisión en el sector de ${nicho}` 
                                }))}
                                className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                                  datosCliente.nichoMercado === nicho
                                    ? 'bg-primary/10 border-primary/50 text-foreground blue-glow'
                                    : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                                }`}
                              >
                                {nicho}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2 mt-4">
                          <Label className="text-xs text-foreground/60">Tema GHL Principal (Dolor/Cuello de Botella) *</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {[
                              'Automatizaciones (Workflows)', 
                              'Inteligencia Artificial (Bots)', 
                              'Gestión de Contactos (CRM)', 
                              'Tareas y Pipelines (Ventas)'
                            ].map(tema => (
                              <button
                                key={tema} type="button"
                                onClick={() => setDatosCliente(d => ({ 
                                  ...d, 
                                  temaGHL: tema, 
                                  problemasPrincipal: `Dificultades escalando, perdiendo prospectos o atascados en procesos manuales relacionados con ${tema} en GoHighLevel.` 
                                }))}
                                className={`p-2 rounded-lg text-xs font-medium border transition-all text-center outline-none ${
                                  datosCliente.temaGHL === tema
                                    ? 'bg-rose-500/10 border-rose-500/50 text-foreground shadow-[0_0_10px_rgba(244,63,94,0.1)]'
                                    : 'bg-input/50 border-border/50 text-muted-foreground hover:bg-input hover:text-foreground'
                                }`}
                              >
                                {tema}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5 mt-4">
                          <Label className="text-xs text-sky-400 font-bold flex items-center gap-2">
                            <Sparkles size={12}/> Nuevas Integraciones GHL (Opcional)
                          </Label>
                          <Textarea
                            value={datosCliente.novedadesGHL || ''}
                            onChange={e => setDatosCliente(d => ({ ...d, novedadesGHL: e.target.value }))}
                            placeholder="Ej: Nueva integración nativa con WhatsApp, o nueva vista de comunidades..."
                            className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-sky-500/50 min-h-[60px] resize-none text-sm"
                          />
                          <p className="text-[10px] text-muted-foreground/50">Ingresa novedades recientes del equipo core de GHL para mantener el contenido a la vanguardia e innovador.</p>
                        </div>
                      </>
                    )}
                    
                    <AnimatePresence>
                      {datosCliente.tipoContenido === 'masterclass' && (
                        <motion.div 
                          className="space-y-4 pt-2 border-t border-border/50 mt-4"
                          initial={{ opacity: 0, height: 0 }} 
                          animate={{ opacity: 1, height: 'auto' }} 
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <div className="space-y-1.5 mt-4">
                            <Label className="text-xs text-rose-400">El Problema Antiguo (El Mundo Manual / Pre-GHL)</Label>
                            <Textarea
                              value={datosCliente.problemaAntiguo || ''}
                              onChange={e => setDatosCliente(d => ({ ...d, problemaAntiguo: e.target.value }))}
                              placeholder="Ej: Usar Excel, perder leads por falta de seguimiento y procesos no escalables..."
                              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-rose-500/50 min-h-[70px] resize-none"
                            />
                          </div>
                          
                          <div className="space-y-1.5">
                            <Label className="text-xs text-emerald-400">Solución Tecnológica (La Nueva Forma en GHL)</Label>
                            <Textarea
                              value={datosCliente.solucionTech || ''}
                              onChange={e => setDatosCliente(d => ({ ...d, solucionTech: e.target.value }))}
                              placeholder="Ej: Pipeline automatizado que envía SMS y correos instantáneos 24/7..."
                              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-emerald-500/50 min-h-[70px] resize-none"
                            />
                          </div>

                          <div className="space-y-2 mt-4 pt-2 border-t border-border/20">
                            <Label className="text-xs text-fuchsia-400 font-bold flex items-center gap-2">
                              Sintetizar / Scrapear Ideas de Contenido
                            </Label>
                            <p className="text-[10px] text-muted-foreground/60 -mt-1 mb-2">
                              Arma bloques rápidos. Actúa como traductor de innovación técnica a ROI de negocio.
                            </p>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                              <Button 
                                size="sm" variant="outline" type="button" 
                                onClick={() => setDatosCliente(d => ({ ...d, ideasContenido: (d.ideasContenido ? d.ideasContenido + '\n' : '') + `💡 ${d.problemaAntiguo || 'El método lento'} vs Automatización GHL` }))}
                                className="text-xs h-8 border-border hover:bg-fuchsia-500/10 hover:text-fuchsia-400 px-2"
                              >
                                + Contraste
                              </Button>
                              <Button 
                                size="sm" variant="outline" type="button" 
                                onClick={() => setDatosCliente(d => ({ ...d, ideasContenido: (d.ideasContenido ? d.ideasContenido + '\n' : '') + `💸 Cómo ahorrar miles de horas usando ${d.temaGHL || 'la automatización'}` }))}
                                className="text-xs h-8 border-border hover:bg-emerald-500/10 hover:text-emerald-400 px-2"
                              >
                                + Costo/Tiempo
                              </Button>
                              <Button 
                                size="sm" variant="outline" type="button" 
                                onClick={() => setDatosCliente(d => ({ ...d, ideasContenido: (d.ideasContenido ? d.ideasContenido + '\n' : '') + `🚀 El paso a paso para configurar esto en GHL desde cero` }))}
                                className="text-xs h-8 border-border hover:bg-sky-500/10 hover:text-sky-400 px-2"
                              >
                                + Tutorial
                              </Button>
                              <Button 
                                size="sm" variant="outline" type="button" 
                                onClick={() => setDatosCliente(d => ({ ...d, ideasContenido: '' }))}
                                className="text-xs h-8 border-border hover:bg-red-500/10 hover:text-red-400 px-2"
                              >
                                Limpiar
                              </Button>
                            </div>
                            <Textarea
                              value={datosCliente.ideasContenido || ''}
                              onChange={e => setDatosCliente(d => ({ ...d, ideasContenido: e.target.value }))}
                              placeholder="Ideas para sintetizar..."
                              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-fuchsia-500/50 min-h-[80px] resize-none text-sm mt-2"
                            />
                          </div>
                        </motion.div>
                      )}
                      
                      {datosCliente.tipoContenido === 'soap_opera' && (
                        <motion.div 
                          className="space-y-4 pt-2 border-t border-border/50 mt-4"
                          initial={{ opacity: 0, height: 0 }} 
                          animate={{ opacity: 1, height: 'auto' }} 
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <div className="space-y-1.5 mt-4">
                            <Label className="text-xs text-fuchsia-400">Mito de la Industria (El Enemigo Invisible)</Label>
                            <Textarea
                              value={datosCliente.mitoIndustria || ''}
                              onChange={e => setDatosCliente(d => ({ ...d, mitoIndustria: e.target.value }))}
                              placeholder="Ej: La gente cree que para bajar de peso tiene que dejar los carbohidratos"
                              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-fuchsia-500/50 min-h-[70px] resize-none"
                            />
                          </div>
                          
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-400">Muro Emocional (El 'Save the Cat' de tu audiencia)</Label>
                            <Textarea
                              value={datosCliente.muroEmocional || ''}
                              onChange={e => setDatosCliente(d => ({ ...d, muroEmocional: e.target.value }))}
                              placeholder="Ej: Sienten vergüenza al ir a la playa porque lo intentaron todo y fracasaron"
                              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-amber-500/50 min-h-[70px] resize-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label className="text-xs text-emerald-400">Epifanía (El momento "Aha!" del Mecanismo Único)</Label>
                            <Textarea
                              value={datosCliente.epifania || ''}
                              onChange={e => setDatosCliente(d => ({ ...d, epifania: e.target.value }))}
                              placeholder="Ej: Descubrí que el problema no era la dieta, sino la leptina..."
                              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-emerald-500/50 min-h-[70px] resize-none"
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Información manual del mercado */}
                  {datosCliente.tipoContenido !== 'masterclass' && (
                    <div className="glass-card rounded-xl p-5 space-y-3 premium-border">
                      <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                         <span className="w-1 h-3 bg-primary rounded-full" />
                         Investigación de Mercado
                      </h2>

                      <div className="space-y-1.5">
                        <Label className="text-xs text-foreground/60">¿Qué hace mal tu competencia? (Opcional)</Label>
                        <Textarea
                          value={datosCliente.competidoresInfo || ''}
                          onChange={e => setDatosCliente(d => ({ ...d, competidoresInfo: e.target.value }))}
                          placeholder="Ej: Tardan mucho, no dan presupuestos fijos, atienden mal..."
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[70px] resize-none text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs text-foreground/60">Quejas comunes de tu sector (Opcional)</Label>
                        <Textarea
                          value={datosCliente.quejasComunes || ''}
                          onChange={e => setDatosCliente(d => ({ ...d, quejasComunes: e.target.value }))}
                          placeholder="Ej: La gente tiene miedo a que le cobren de más sin saber por qué..."
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 min-h-[70px] resize-none text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Botón de acción principal */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <Button
                  onClick={generarGuionTotal}
                  disabled={!camposCompletos || isGenerandoVSL}
                  className="w-full sm:w-auto bg-primary hover:bg-[#38BDF8] text-foreground font-bold px-8 py-3 h-auto rounded-xl text-sm disabled:opacity-40 disabled:cursor-not-allowed blue-glow transition-all duration-200"
                >
                  {isGenerandoVSL ? (
                    <>
                      <Loader2 size={15} className="animate-spin mr-2" />
                      Generando Guion...
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} className="mr-2" />
                      Generar {datosCliente.tipoContenido === 'masterclass' ? 'Masterclass' : 'Short/Reel'}
                      <ChevronRight size={14} className="ml-1" />
                    </>
                  )}
                </Button>
                {!camposCompletos && (
                  <p className="text-xs text-foreground/30">Completa los campos obligatorios (*)</p>
                )}
              </div>
            </motion.div>
        )}

        {/* ── TAB 3: Editor VSL ────────────────────────────────────────────── */}
        {pestanaActiva === 'editor' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Toolbar del editor */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {datosCliente.nombreNegocio ? `Guion: ${datosCliente.nombreNegocio}` : 'Editor de Guiones Maestros'}
                  </h2>
                  <p className="text-xs text-foreground/35 mt-0.5">
                    Edita cada bloque. El panel rojo muestra la lógica de conversión detrás de cada sección.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {auditoria && <AuditBadge auditoria={auditoria} />}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowTeleprompter(true)}
                    className="border-foreground/[0.1] bg-input text-foreground/60 hover:text-foreground text-xs"
                  >
                    <MonitorPlay size={12} className="mr-1.5" />
                    Teleprompter
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={exportarGuion}
                    className="border-foreground/[0.1] bg-input text-foreground/60 hover:text-foreground text-xs"
                  >
                    <Download size={12} className="mr-1.5" />
                    Exportar .md
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copiarTodoElGuion}
                    className="border-foreground/[0.1] bg-input text-foreground/60 hover:text-foreground hover:border-foreground/[20] text-xs"
                  >
                    <Copy size={12} className="mr-1.5" />
                    Copiar todo
                  </Button>
                </div>
              </div>

              {bloques.length === 0 ? (
                /* Estado vacío */
                <div className="glass-card premium-border rounded-2xl p-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                    <FileText size={22} className="text-primary/80" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground/60 mb-2">
                    El guion aún no fue generado
                  </h3>
                  <p className="text-sm text-foreground/30 mb-5">
                    Completa la configuración e inicia la generación para ver el guion.
                  </p>
                  <Button
                    onClick={() => setPestanaActiva('configuracion')}
                    variant="outline"
                    className="border-foreground/[0.1] text-muted-foreground hover:text-foreground"
                  >
                    Ir a Configuración
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Selector de Hooks A/B/C */}
                  {hooks && (
                    <div className="glass-card premium-border rounded-2xl p-5">
                      <HookVariants
                        hookA={hooks.hookA}
                        hookB={hooks.hookB}
                        hookC={hooks.hookC}
                        seleccionado={hookSeleccionado}
                        onSeleccionar={setHookSeleccionado}
                      />
                    </div>
                  )}

                  {/* Separador */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-input" />
                    <span className="text-[10px] text-muted-foreground/50 uppercase tracking-widest font-mono">
                      Guion principal · {bloques.length} bloques
                    </span>
                    <div className="flex-1 h-px bg-input" />
                  </div>

                  {/* Bloques del guion */}
                  <div className="space-y-4">
                    {bloques.map((bloque, index) => (
                      <ScriptBlock
                        key={bloque.id}
                        bloque={bloque}
                        index={index}
                        onActualizar={actualizarBloque}
                        onRegenerarBloque={regenerarBloque}
                        isRegenerando={bloqueRegenerando === bloque.id}
                      />
                    ))}
                  </div>

                  {/* Footer del guion */}
                  <div className="glass-card premium-border rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-foreground/25">
                      Guion generado con VSL Generator Pro · {new Date().toLocaleDateString('es-UY')}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <Button size="sm" variant="outline" onClick={generarGuionTotal}>
                        <RefreshCwIcon size={11} className="mr-1.5" />
                        Regenerar
                      </Button>
                      <Button
                        size="sm"
                        disabled={isExporting}
                        onClick={exportarPDFFinal}
                        className="bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 px-4 font-bold"
                      >
                        {isExporting ? <Loader2 size={14} className="animate-spin mr-2" /> : <Download size={14} className="mr-2" />}
                        Generar PDF
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
        )}

      </main>

      {/* ── CONTENEDOR OCULTO PARA EXPORTACIÓN PDF ────────────────────── */}
      <div id="pdf-export-content-wrapper" style={{ display: 'none', position: 'absolute', top: '-9999px', left: '-9999px' }}>
        <ExportTemplate 
          datosCliente={datosCliente} 
          bloques={bloques} 
          hookActual={hooks ? (hookSeleccionado === 'A' ? hooks.hookA : hookSeleccionado === 'B' ? hooks.hookB : hooks.hookC) : null}
        />
      </div>

      <TeleprompterModal 
        isOpen={showTeleprompter} 
        onClose={() => setShowTeleprompter(false)} 
        bloques={bloques} 
        hookActual={hooks ? (hookSeleccionado === 'A' ? hooks.hookA : hookSeleccionado === 'B' ? hooks.hookB : hooks.hookC) : null}
      />
    </div>
  );
}

// Mini icono auxiliar inline
function RefreshCwIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}
