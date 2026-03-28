import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, AlertTriangle, ShieldCheck, Gift, Users, Rocket, Play, RotateCcw } from 'lucide-react';
import { BlueprintStep } from './BlueprintStep';
import type { DatosCliente } from '@/lib/utils';

interface BlueprintVisualizerProps {
  datosCliente: DatosCliente;
  hideControls?: boolean;
  lightMode?: boolean;
}

export function BlueprintVisualizer({ datosCliente, hideControls, lightMode }: BlueprintVisualizerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [keyToRemount, setKeyToRemount] = useState(0);

  // Reiniciar la secuencia al cambiar de "play"
  const startSequence = () => {
    setIsPlaying(false);
    setTimeout(() => {
      setKeyToRemount(prev => prev + 1);
      setIsPlaying(true);
    }, 100);
  };

  useEffect(() => {
    // Iniciar automáticamente al montar
    startSequence();
  }, [datosCliente.nombreNegocio]);

  // Extraemos variables para inyectar si existen, o usamos placeholders realistas
  const {
    avatarObjetivo,
    problemasPrincipal,
    propuestaUnica,
    granPromesa,
    pruebaSocial,
    garantia
  } = datosCliente;

  const steps = [
    {
      titulo: 'El Gancho (The Hook)',
      descripcion: 'Atrapamos la atención en los primeros 5 segundos rompiendo el patrón mental y dirigiéndonos exactamente a nuestro Avatar Operativo.',
      ejemplo: avatarObjetivo ? `Atención ${avatarObjetivo.split(',')[0]}...` : 'Atención dueños de negocio...',
      icono: <Target size={24} />
    },
    {
      titulo: 'Agitación del Problema (The Pain)',
      descripcion: 'Entramos a la conversión validando sus frustraciones. Si podemos articular su problema mejor que ellos, asumirán automáticamente que tenemos la solución.',
      ejemplo: problemasPrincipal || 'Estás perdiendo tiempo y dinero intentando soluciones que no funcionan.',
      icono: <AlertTriangle size={24} />
    },
    {
      titulo: 'El Mecanismo Único (The Mechanism)',
      descripcion: 'Presentamos un nuevo "vehículo" de solución. No es que ellos hayan fallado antes, es que estaban usando la herramienta equivocada. El nuestro es distinto.',
      ejemplo: propuestaUnica || 'Nuestro sistema propietario basado en IA de diagnóstico predictivo.',
      icono: <Rocket size={24} />
    },
    {
      titulo: 'La Oferta Irresistible (The Offer & Promise)',
      descripcion: 'Apilamos el valor de lo que van a conseguir y hacemos una promesa audaz que separe a nuestra oferta del mercado comoditizado.',
      ejemplo: granPromesa || 'Duplicá tus citas en 30 días garantizado.',
      icono: <Gift size={24} />
    },
    {
      titulo: 'Prueba Social (Social Proof)',
      descripcion: 'Derribamos la incredulidad lógica mostrando que esto ya funcionó para otros pares de su industria. Validación de resultados.',
      ejemplo: pruebaSocial || 'Más de 50 clínicas escaladas exitosamente el mes pasado.',
      icono: <Users size={24} />
    },
    {
      titulo: 'Inversión de Riesgo (Risk Reversal)',
      descripcion: 'Eliminamos la fricción emocional de la compra absorbiendo nosotros el riesgo de la transacción con una garantía fuerte.',
      ejemplo: garantia || 'Garantía del 100%. Si no ves resultados, te devolvemos el dinero y sumamos $500 por tu tiempo.',
      icono: <ShieldCheck size={24} />
    }
  ];

  return (
    <div id="vsl-blueprint-export-container" className={`w-full min-h-screen p-6 md:p-10 font-sans ${lightMode ? 'bg-slate-50 text-slate-900' : 'bg-background text-foreground'}`}>
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header de la Infografía */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="text-center space-y-4"
        >
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold tracking-widest uppercase mb-4 ${lightMode ? 'bg-red-50 border-red-200 text-red-600 shadow-sm' : 'bg-primary/10 border-primary/20 text-primary shadow-[0_0_15px_rgba(239,68,68,0.2)]'}`}
          >
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${lightMode ? 'bg-red-600' : 'bg-primary'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${lightMode ? 'bg-red-600' : 'bg-primary'}`}></span>
            </span>
            SISTEMA DE CONVERSIÓN ACTIVO
          </motion.div>
          <h1 className={`text-3xl md:text-5xl font-black tracking-tight ${lightMode ? 'text-slate-900' : 'text-foreground'}`}>
            El Blueprint <span className={`text-transparent bg-clip-text ${lightMode ? 'bg-gradient-to-r from-red-600 to-red-500' : 'bg-gradient-to-r from-red-500 to-rose-600'}`}>Matemático</span>
          </h1>
          <p className={`max-w-2xl mx-auto text-sm md:text-base leading-relaxed ${lightMode ? 'text-slate-600' : 'text-muted-foreground'}`}>
            Estructura psicológica RMBC detallada paso a paso. Observá cómo 
            transformamos datos brutos en una máquina de ventas altamente predecible.
          </p>
          
          {!hideControls && (
            <div className="flex justify-center pt-4">
              <button 
                onClick={startSequence}
                className="flex items-center gap-2 px-4 py-2 bg-card/60 border border-border rounded-xl text-sm font-bold hover:bg-muted text-foreground transition-all active:scale-95 shadow-sm"
              >
                <RotateCcw size={14} className="text-primary" />
                Re-animar Secuencia
              </button>
            </div>
          )}
        </motion.div>

        {/* Contenedor de los pasos tipo Funnel */}
        <div className="relative pt-10 pb-20">
          <div className="flex flex-col items-center gap-10 md:gap-10" key={keyToRemount}>
            {isPlaying && steps.map((step, idx) => (
              <BlueprintStep
                key={idx}
                numero={idx + 1}
                titulo={step.titulo}
                descripcion={step.descripcion}
                ejemploCliente={step.ejemplo}
                icono={step.icono}
                delay={idx * 0.15}
                totalSteps={steps.length}
                lightMode={lightMode}
              />
            ))}
          </div>
        </div>

        {/* Footer info (opcional para PDF) */}
        <div className={`mt-12 pt-8 border-t flex flex-col items-center justify-center text-center ${lightMode ? 'border-slate-200' : 'border-border'}`}>
          <img 
            src="/logo.png" 
            alt="ad MediaSolution Logo" 
            className={`h-8 w-auto object-contain mb-4 transition-all duration-300 ${lightMode ? 'filter brightness-0 opacity-40' : 'opacity-80 grayscale hover:grayscale-0'}`}
          />
          <p className={`text-xs tracking-wider uppercase ${lightMode ? 'text-slate-400' : 'text-muted-foreground'}`}>
            Metodología Propietaria © {new Date().getFullYear()} ad MediaSolution
          </p>
        </div>
      </div>
    </div>
  );
}
