import React from 'react';
import { motion } from 'framer-motion';

interface BlueprintStepProps {
  numero: number;
  titulo: string;
  descripcion: string;
  ejemploCliente?: string;
  icono: React.ReactNode;
  delay?: number;
  totalSteps: number;
  lightMode?: boolean;
}

export function BlueprintStep({ numero, titulo, descripcion, ejemploCliente, icono, delay = 0, totalSteps, lightMode }: BlueprintStepProps) {
  // Calculamos el ancho para crear un efecto de embudo (funnel) invertido
  const widthPercentage = 100 - ((numero - 1) * 7);

  return (
    <motion.div
      initial={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay, type: "spring", bounce: 0.3 }}
      className="relative flex flex-col items-center mx-auto group"
      style={{ width: `${widthPercentage}%`, zIndex: totalSteps - numero }}
    >
      {/* Línea vertical conectora centrada hacia el siguiente bloque */}
      {numero !== totalSteps && (
        <motion.div 
          initial={{ height: 0 }}
          animate={{ height: "40px" }}
          transition={{ duration: 0.6, delay: delay + 0.4, ease: "easeInOut" }}
          className={`hidden md:block absolute -bottom-[40px] left-1/2 -translate-x-1/2 w-[3px] z-0 ${lightMode ? 'bg-slate-200' : 'bg-gradient-to-b from-primary via-primary/40 to-transparent'}`} 
        />
      )}

      {/* Caja Principal del Nivel del Funnel */}
      <motion.div 
        whileHover={{ scale: 1.01, translateY: -2 }}
        className={`transition-all rounded-2xl p-6 md:p-8 w-full relative overflow-hidden flex flex-col items-center text-center z-10 ${
          lightMode 
            ? 'bg-white border border-slate-200 shadow-sm' 
            : 'bg-[#111116]/80 backdrop-blur-xl border border-white/5 hover:border-primary/40 shadow-[0_15px_40px_rgb(0,0,0,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]'
        }`}
      >
        {/* Glow de fondo central (Solo Dark Mode) */}
        {!lightMode && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />}

        {/* Ícono Metodológico Flotante */}
        <motion.div 
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, delay: delay + 0.2, type: "spring", bounce: 0.5 }}
          className={`flex items-center justify-center w-16 h-16 mb-5 rounded-2xl border ${
            lightMode
              ? 'bg-red-50 border-red-200 text-red-600 shadow-sm'
              : 'bg-gradient-to-br from-background to-background/50 border-primary/30 text-primary shadow-[0_0_20px_rgba(239,68,68,0.2)]'
          }`}
        >
          {icono}
        </motion.div>

        <h3 className={`text-2xl font-black mb-3 tracking-tight flex items-center justify-center gap-3 ${lightMode ? 'text-slate-900' : 'text-white'}`}>
          <span className={`px-3 py-1 text-sm rounded-lg border ${lightMode ? 'bg-red-50 text-red-600 border-red-200' : 'bg-primary/10 text-primary border-primary/20'}`}>
            Fase {numero}
          </span>
          {titulo}
        </h3>
        
        <p className={`text-sm md:text-base leading-relaxed max-w-3xl ${lightMode ? 'text-slate-600' : 'text-muted-foreground'}`}>
          {descripcion}
        </p>

        {/* Inyección dinámica de datos del cliente - Estilo Pizarra de Trabajo */}
        {ejemploCliente && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ delay: delay + 0.5, duration: 0.5 }}
            className="mt-8 w-full relative"
          >
            <div className={`absolute inset-0 rounded-xl ${lightMode ? 'bg-slate-50' : 'bg-gradient-to-r from-transparent via-primary/5 to-transparent'}`} />
            <div className={`pt-6 relative z-10 ${lightMode ? 'border-t border-slate-200' : 'border-t border-border/30'}`}>
              <span className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm ${lightMode ? 'bg-white border text-slate-500 border-slate-200' : 'bg-background border border-border/50 text-foreground/60'}`}>
                Inyección de Datos del Cliente
              </span>
              <p className={`italic font-medium text-lg md:text-xl py-2 px-4 ${lightMode ? 'text-slate-800' : 'text-foreground/90'}`}>
                "{ejemploCliente}"
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
