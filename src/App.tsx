import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  Terminal,
  LayoutDashboard,
  Webhook,
  Filter,
  Activity,
  User,
  Settings,
  Circle
} from 'lucide-react';

// --- DATA & LOGIC DEFINITIONS ---

type Route = 'ALTA' | 'MEDIA' | 'BAJA' | 'REVISIÓN';

interface LeadData {
  id: string;
  empresa_nombre: string;
  empresa_tamano: '1-10' | '11-50' | '51-200' | '201+';
  urgencia: 'Inmediata' | '1-3 meses' | 'Solo explorando' | '';
  presupuesto: 'Alto' | 'Medio' | 'Bajo' | 'Ninguno' | '';
  interes: 'Buscando solución' | 'Prueba gratis' | 'Curiosidad' | '';
  lead_tipo: 'Empresa' | 'Estudiante' | 'Freelance' | '';
  email: string;
}

const TEST_CASES: { data: LeadData; expected: Route; reason: string }[] = [
  { data: { id: '1', empresa_nombre: 'Global Tech', empresa_tamano: '201+', urgencia: 'Inmediata', presupuesto: 'Alto', interes: 'Buscando solución', lead_tipo: 'Empresa', email: 'vp@global.com' }, expected: 'ALTA', reason: 'VIP: Tamaño 201+, Urgencia Inmediata y Presupuesto Alto.' },
  { data: { id: '2', empresa_nombre: 'Midsize Co', empresa_tamano: '51-200', urgencia: '1-3 meses', presupuesto: 'Medio', interes: 'Buscando solución', lead_tipo: 'Empresa', email: 'it@midsize.com' }, expected: 'MEDIA', reason: 'Empresa mediana con interés genuino.' },
  { data: { id: '3', empresa_nombre: 'Uni Study', empresa_tamano: '1-10', urgencia: 'Solo explorando', presupuesto: 'Ninguno', interes: 'Prueba gratis', lead_tipo: 'Estudiante', email: 'student@edu.es' }, expected: 'BAJA', reason: 'Estudiante sin presupuesto.' },
  { data: { id: '4', empresa_nombre: 'Startup X', empresa_tamano: '11-50', urgencia: 'Inmediata', presupuesto: 'Bajo', interes: 'Buscando solución', lead_tipo: 'Empresa', email: 'founder@startup.io' }, expected: 'MEDIA', reason: 'Pyme con interés real.' },
  { data: { id: '5', empresa_nombre: 'Freelance', empresa_tamano: '1-10', urgencia: 'Solo explorando', presupuesto: 'Ninguno', interes: 'Curiosidad', lead_tipo: 'Freelance', email: 'juan@gmail.com' }, expected: 'BAJA', reason: 'Freelance sin presupuesto.' },
  { data: { id: '6', empresa_nombre: '', empresa_tamano: '201+', urgencia: '', presupuesto: '', interes: '', lead_tipo: 'Empresa', email: 'secret@corp.com' }, expected: 'REVISIÓN', reason: 'Faltan datos críticos en empresa grande.' },
  { data: { id: '7', empresa_nombre: 'Ghost Inc', empresa_tamano: '1-10', urgencia: 'Inmediata', presupuesto: 'Alto', interes: 'Buscando solución', lead_tipo: 'Empresa', email: '' }, expected: 'REVISIÓN', reason: 'Email ausente; requiere validación.' },
  { data: { id: '8', empresa_nombre: 'Big Corp', empresa_tamano: '201+', urgencia: 'Inmediata', presupuesto: 'Bajo', interes: 'Curiosidad', lead_tipo: 'Empresa', email: 'test@big.com' }, expected: 'REVISIÓN', reason: 'Inconsistencia: Empresa grande con presupuesto bajo.' },
  { data: { id: '9', empresa_nombre: '?', empresa_tamano: '51-200', urgencia: '1-3 meses', presupuesto: 'Medio', interes: 'Buscando solución', lead_tipo: 'Empresa', email: 'anonymous@comp.com' }, expected: 'REVISIÓN', reason: 'Nombre de empresa no válido (?).' },
  { data: { id: '10', empresa_nombre: 'Error 404', empresa_tamano: '11-50', urgencia: '', presupuesto: 'Alto', interes: '', lead_tipo: 'Empresa', email: 'contact@error.com' }, expected: 'REVISIÓN', reason: 'Campos clave vacíos a pesar de presupuesto.' },
  { data: { id: '11', empresa_nombre: 'Just Border', empresa_tamano: '201+', urgencia: '1-3 meses', presupuesto: 'Alto', interes: 'Buscando solución', lead_tipo: 'Empresa', email: 'border@corp.com' }, expected: 'MEDIA', reason: 'Falta urgencia inmediata.' },
  { data: { id: '12', empresa_nombre: 'Wealthy Student', empresa_tamano: '1-10', urgencia: 'Inmediata', presupuesto: 'Alto', interes: 'Buscando solución', lead_tipo: 'Estudiante', email: 'rich@uni.edu' }, expected: 'BAJA', reason: 'Perfil de estudiante detectado.' },
  { data: { id: '13', empresa_nombre: 'Solo Freelance', empresa_tamano: '1-10', urgencia: 'Inmediata', presupuesto: 'Bajo', interes: 'Buscando solución', lead_tipo: 'Freelance', email: 'pyme@pyme.com' }, expected: 'MEDIA', reason: 'Interés real se procesa en Media.' },
  { data: { id: '14', empresa_nombre: 'MegaCorp', empresa_tamano: '201+', urgencia: 'Solo explorando', presupuesto: 'Bajo', interes: 'Curiosidad', lead_tipo: 'Empresa', email: 'm@megacorp.com' }, expected: 'REVISIÓN', reason: 'Señales de compra débiles para gran empresa.' },
  { data: { id: '15', empresa_nombre: 'Quick Test', empresa_tamano: '11-50', urgencia: 'Inmediata', presupuesto: 'Ninguno', interes: 'Prueba gratis', lead_tipo: 'Empresa', email: 'test@test.com' }, expected: 'BAJA', reason: 'Sin presupuesto real.' }
];

const FILTER_EXPRESSIONS = [
  { name: 'ALTA: Enterprise Priority', expression: '{{1.tamano}} = "201+" AND {{1.urgencia}} = "Inmediata" AND {{2.presupuesto}} = "Alto"', type: 'alta' },
  { name: 'MEDIA: Growth Interest', expression: '({{1.tamano}} IN ["11-50", "51-200"] AND {{1.interes}} = "Buscando solución") OR ({{1.tamano}} = "201+" AND {{1.urgencia}} != "Inmediata")', type: 'media' },
  { name: 'BAJA: Low Impact', expression: '{{1.lead_tipo}} = "Estudiante" OR {{1.presupuesto}} = "Ninguno" OR {{1.interes}} = "Curiosidad"', type: 'baja' },
  { name: 'REVISIÓN: Manual Review', expression: '{{1.email}} NOT EXISTS OR {{5.nombre}} NOT EXISTS OR ({{1.tamano}} = "201+" AND {{2.presupuesto}} = "Bajo")', type: 'revis' }
];

// --- COMPONENTS ---

const Sidebar = () => (
  <aside className="w-[240px] bg-[#1e293b] text-white flex flex-col h-screen fixed left-0 top-0 z-10 shrink-0">
    <div className="p-6">
      <div className="font-extrabold text-xl tracking-tighter mb-10 flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center text-sm font-black">M</div>
        MAKE_ARCH_v6
      </div>
      <nav className="space-y-1">
        {[
          { icon: LayoutDashboard, label: 'Dashboard', active: false },
          { icon: Filter, label: 'Práctica 6: Router', active: true },
          { icon: Webhook, label: 'Webhooks', active: false },
          { icon: Terminal, label: 'Filters Logic', active: false },
          { icon: Activity, label: 'Execution Logs', active: false },
        ].map((item, i) => (
          <div 
            key={i} 
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-default
              ${item.active ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <item.icon size={18} />
            {item.label}
          </div>
        ))}
      </nav>
    </div>

    <div className="mt-auto p-6">
      <div className="bg-slate-800/50 p-4 rounded-xl text-center mb-6">
        <span className="text-2xl font-black block text-white">98.4%</span>
        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Precisión Ruteo</span>
      </div>
      <div className="flex items-center gap-3 px-2">
        <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center"><User size={16}/></div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold truncate">Admin B2B</p>
          <p className="text-[10px] text-slate-500 truncate">Enterprise Plan</p>
        </div>
        <Settings size={14} className="text-slate-600" />
      </div>
    </div>
  </aside>
);

const Card = ({ title, children, className = "", rightContent }: { title: string, children: React.ReactNode, className?: string, rightContent?: React.ReactNode }) => (
  <div className={`bg-white border border-[#e2e8f0] rounded-xl shadow-sm flex flex-col ${className}`}>
    <div className="px-5 py-3.5 border-b border-[#e2e8f0] flex items-center justify-between">
      <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{title}</h3>
      {rightContent}
    </div>
    <div className="p-5 flex-1">
      {children}
    </div>
  </div>
);

const Node = ({ type, title, code }: { type: string, title: string, code: string }) => {
  const colors: Record<string, string> = {
    alta: 'border-[#10b981] bg-emerald-50/30',
    media: 'border-[#3b82f6] bg-blue-50/30',
    baja: 'border-[#64748b] bg-slate-50/50',
    revis: 'border-[#f59e0b] bg-amber-50/30'
  };
  return (
    <div className={`p-3 rounded-lg border border-[#e2e8f0] border-l-4 ${colors[type] || colors.baja}`}>
      <div className="text-[11px] font-bold text-slate-700 mb-1">{title}</div>
      <code className="block text-[10px] bg-slate-200/50 p-2 rounded font-mono text-slate-600 overflow-x-auto">
        {code}
      </code>
    </div>
  );
};

export default function App() {
  const [activeLead, setActiveLead] = useState<LeadData | null>(null);

  const calculateRoute = (lead: LeadData): Route => {
    if (!lead.email || !lead.empresa_nombre || (lead.empresa_nombre === '?') || lead.urgencia === '' || (lead.empresa_tamano === '201+' && lead.presupuesto === 'Bajo')) {
      return 'REVISIÓN';
    }
    if (lead.lead_tipo === 'Estudiante' || lead.presupuesto === 'Ninguno' || lead.interes === 'Curiosidad') {
      return 'BAJA';
    }
    if (lead.empresa_tamano === '201+' && lead.urgencia === 'Inmediata' && lead.presupuesto === 'Alto') {
      return 'ALTA';
    }
    return 'MEDIA';
  };

  return (
    <div className="flex min-h-screen font-sans bg-[#f8fafc] text-slate-800">
      <Sidebar />
      
      <main className="ml-[240px] flex-1 p-8 flex flex-col gap-8">
        {/* HEADER */}
        <header className="flex justify-between items-end border-b border-slate-200 pb-6 shrink-0">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Prototipo de Lógica: Router & Filters</h1>
            <p className="text-sm text-slate-500 font-medium">Módulo de calificación de leads B2B automatizado</p>
          </div>
          <div className="text-right text-[11px] font-bold text-slate-400 space-y-0.5">
            <div>STATUS: <span className="text-emerald-500">ONLINE</span></div>
            <div>STATION ID: PR-006-2023</div>
          </div>
        </header>

        {/* VIEW GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          
          {/* LEFT PANEL */}
          <div className="xl:col-span-2 space-y-6">
            <Card title="Estructura del Router" rightContent={<div className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-blue-100 text-blue-600">4 RUTAS ACTIVAS</div>}>
              <div className="space-y-3">
                {FILTER_EXPRESSIONS.map((f, i) => (
                  <div key={i}>
                    <Node type={f.type} title={f.name} code={f.expression} />
                  </div>
                ))}
              </div>
              
              <div className="mt-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Expresiones Make.com</h4>
                <div className="bg-slate-900 p-4 rounded-xl shadow-inner">
                  <pre className="text-[10px] text-slate-400 font-mono leading-relaxed overflow-x-auto">
{`// Filter: ALTA (Priority)
{{1.budget}} >= 5000 && 
{{1.size}} = "Enterprise" && 
{{1.urgency}} = "ASAP"

// Filter: REVISIÓN (Manual)
length({{1.email}}) < 5 || 
{{1.name}} = "test" || 
ifempty({{1.company}}; true)`}
                  </pre>
                </div>
              </div>
            </Card>
          </div>

          {/* RIGHT PANEL */}
          <div className="xl:col-span-3 space-y-6">
            
            {/* SIMULATOR */}
            <Card title="Lead Flow Simulator (Make Emulator)">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Seleccionar entrada de datos:</p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {TEST_CASES.map((tc, i) => (
                      <button 
                        key={i}
                        onClick={() => setActiveLead(tc.data)}
                        className={`h-9 rounded-md border font-mono text-[11px] font-bold transition-all
                          ${activeLead?.id === tc.data.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300'}`}
                      >
                        {tc.data.id}
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-slate-400 italic">Haz clic en un ID para simular el ruteo lógico en el nodo.</p>
                </div>

                <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-5 flex flex-col relative overflow-hidden min-h-[220px]">
                  <AnimatePresence mode="wait">
                    {activeLead ? (
                      <motion.div 
                        key={activeLead.id}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="flex-1 flex flex-col"
                      >
                        <div className="flex items-center gap-2 mb-4">
                          <Database size={14} className="text-blue-500" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Processing ID_{activeLead.id}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 mb-auto">
                          {[
                            { label: 'Company Name', val: activeLead.empresa_nombre || "NULL" },
                            { label: 'Size Segment', val: activeLead.empresa_tamano },
                            { label: 'Urgency Tier', val: activeLead.urgencia || "UNDEFINED" },
                            { label: 'Verified Budget', val: activeLead.presupuesto || "NULL" },
                          ].map((field, idx) => (
                            <div key={idx} className="bg-white border border-slate-100 p-2.5 rounded-lg shadow-sm">
                              <span className="block text-[8px] font-black text-slate-400 uppercase mb-0.5 tracking-tighter">{field.label}</span>
                              <span className="text-[10px] font-bold truncate block text-slate-700">{field.val}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-500">Router Allocation:</span>
                          <motion.div 
                            layoutId="decision-badge"
                            className={`px-4 py-1.5 rounded-full text-[10px] font-black font-mono shadow-sm
                              ${calculateRoute(activeLead) === 'ALTA' ? 'bg-[#dcfce7] text-[#166534]' : 
                                calculateRoute(activeLead) === 'MEDIA' ? 'bg-[#dbeafe] text-[#1e40af]' : 
                                calculateRoute(activeLead) === 'BAJA' ? 'bg-[#f1f5f9] text-[#475569]' : 
                                'bg-[#fef3c7] text-[#92400e]'}`}
                          >
                            {calculateRoute(activeLead)}
                          </motion.div>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                        <Terminal size={40} strokeWidth={1.5} />
                        <p className="text-[10px] font-black uppercase tracking-widest mt-4">Waiting for Input</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Card>

            {/* TEST MATRIX */}
            <Card title="Matriz de Pruebas (15 Escenarios)">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] font-medium border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-3 text-slate-400 font-black uppercase tracking-widest text-[9px]">Lead Input</th>
                      <th className="px-4 py-3 text-slate-400 font-black uppercase tracking-widest text-[9px] text-center">Expected</th>
                      <th className="px-4 py-3 text-slate-400 font-black uppercase tracking-widest text-[9px]">Justification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {TEST_CASES.map((tc, i) => (
                      <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 w-5">{tc.data.id}</span>
                            <span className="text-slate-500 truncate max-w-[150px]">
                              {tc.data.empresa_nombre || "(Nulo)"}, {tc.data.presupuesto || "$?"}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded font-black text-[9px]
                            ${tc.expected === 'ALTA' ? 'bg-emerald-100 text-emerald-700' : 
                              tc.expected === 'MEDIA' ? 'bg-blue-100 text-blue-700' : 
                              tc.expected === 'BAJA' ? 'bg-slate-200 text-slate-600' : 
                              'bg-amber-100 text-amber-700'}`}>
                            {tc.expected}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-400 text-[10px] italic leading-tight">{tc.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

        </div>

        {/* FOOTER */}
        <footer className="mt-auto border-t border-slate-200 pt-8 pb-8 flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
          <div className="flex gap-10">
            <div className="flex items-center gap-2"><Circle size={8} fill="currentColor" className="text-emerald-500" /> System Online</div>
            <span>Module: LeadQualification_V6</span>
          </div>
          <span>B2B Automation Architects © 2026</span>
        </footer>
      </main>
    </div>
  );
}
