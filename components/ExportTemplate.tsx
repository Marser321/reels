import React from 'react';
import { BlueprintVisualizer } from './BlueprintVisualizer';
import type { DatosCliente, BloqueVSL } from '@/lib/utils';

interface ExportTemplateProps {
  datosCliente: DatosCliente;
  bloques: BloqueVSL[];
  hookActual: { texto: string } | null;
}

export function ExportTemplate({ datosCliente, bloques, hookActual }: ExportTemplateProps) {
  return (
    <div id="pdf-export-content" className="w-[1200px] bg-white text-slate-900 font-sans overflow-hidden">
      
      {/* PÁGINA 1: PORTADA VIP */}
      <div className="h-[1600px] w-[1200px] flex flex-col items-center justify-center relative p-20 page-break-after">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-white z-0" />
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at center, #ef4444 0%, transparent 60%)' }} />
        
        <div className="z-10 text-center space-y-12 w-full max-w-4xl mx-auto border border-slate-200 p-24 bg-white/60 backdrop-blur-xl rounded-3xl shadow-xl">
          <img src="/logo.png" alt="Logo" className="h-16 w-auto mx-auto mb-10 object-contain drop-shadow-sm filter brightness-0" />
          
          <div className="inline-block px-10 py-3 rounded-full bg-red-50 border border-red-200 text-red-600 text-lg font-bold tracking-widest uppercase shadow-sm">
            Ingeniería de Conversión Avanzada
          </div>
          
          <h1 className="text-[80px] leading-[1.1] font-black tracking-tight text-slate-900 drop-shadow-sm">
            Tu Guion VSL <span className="text-red-600">Optimizador</span> de Ventas.
          </h1>
          
          <div className="w-32 h-1 bg-gradient-to-r from-red-600 to-transparent mx-auto rounded-full" />
          
          <div className="text-2xl text-slate-500 font-medium">
            Preparado en exclusiva para: <br />
            <span className="text-3xl text-slate-900 font-black mt-2 block">{datosCliente.nombreNegocio || 'Cliente VIP'}</span>
          </div>
        </div>
        
        <div className="absolute bottom-20 z-10 text-center w-full text-slate-400 text-lg uppercase tracking-[0.3em] font-medium">
          Confidencial · {new Date().getFullYear()} · ad MediaSolution
        </div>
      </div>

      {/* PÁGINA 2: EL GUION VSL ESCRITO */}
      <div className="min-h-[1600px] w-[1200px] p-20 py-32 bg-white page-break-after relative border-t border-slate-100">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-6 mb-16">
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center border border-red-200">
              <span className="text-red-600 text-3xl font-black">1</span>
            </div>
            <h2 className="text-5xl font-black tracking-tight text-slate-900">El Guion VSL</h2>
          </div>
          
          <div className="space-y-12">
            {hookActual && (
              <div className="border border-slate-200 rounded-2xl p-10 bg-slate-50 shadow-sm">
                <h3 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-4">FASE 1: El Gancho</h3>
                <p className="text-2xl leading-relaxed font-semibold text-slate-800">
                  {hookActual.texto}
                </p>
              </div>
            )}
            
            {bloques.map((b, i) => (
              <div key={b.id} className="border border-slate-200 rounded-2xl p-10 bg-white shadow-sm">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">FASE {i + 2}: {b.titulo}</h3>
                <p className="text-[22px] leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
                  {b.texto}
                </p>
                <div className="mt-8 pt-6 border-t border-slate-100 text-lg text-slate-500 italic">
                  <span className="text-red-600 font-bold not-italic">Por qué funciona:</span> {b.logicaConversion}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PÁGINA 3 y 4: EL BLUEPRINT VISUAL */}
      <div className="min-h-[1600px] w-[1200px] bg-slate-50 py-20 pb-40 border-t border-slate-200">
        <BlueprintVisualizer datosCliente={datosCliente} hideControls={true} lightMode={true} />
      </div>

    </div>
  );
}

