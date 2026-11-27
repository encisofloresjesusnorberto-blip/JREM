import React, { useState } from 'react';
import {
  DatabaseNewsTip,
  NewsTipCategory,
  DiagramType,
  loadDatabaseNewsTips,
  saveDatabaseNewsTips,
  resetDatabaseNewsTips,
} from '../data/databaseNewsTipsData';
import { AppTheme, THEMES } from '../utils/themeConfig';
import { loginAudio } from '../utils/audioSynth';
import {
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  Zap,
  Shield,
  Cpu,
  Flame,
  Award,
  BookOpen,
  Layers,
  Save,
  X,
  Clock,
  Tag,
  ArrowRight,
} from 'lucide-react';

interface DatabaseNewsTipsAdminProps {
  currentTheme?: AppTheme;
  onBackToOverview?: () => void;
}

const CATEGORY_OPTIONS: { value: NewsTipCategory; label: string; icon: string }[] = [
  { value: 'TIP', label: '💡 Tip de Indexación & SQL', icon: '💡' },
  { value: 'RELEASE', label: '🚀 Nuevo Lanzamiento 2026', icon: '🚀' },
  { value: 'CERTIFICATION', label: '🎓 Certificación Oficial DBA', icon: '🎓' },
  { value: 'ARCHITECTURE', label: '🛡️ Alta Disponibilidad & DR', icon: '🛡️' },
  { value: 'SECURITY', label: '🔒 Seguridad & Compliance', icon: '🔒' },
  { value: 'TUNING', label: '⚡ Optimización & Rendimiento', icon: '⚡' },
];

const DIAGRAM_OPTIONS: { value: DiagramType; label: string }[] = [
  { value: 'brain', label: 'IA / Red Neuronal & Vectores' },
  { value: 'gauge', label: 'Tacómetro de Rendimiento' },
  { value: 'rocket', label: 'Cohete de Lanzamiento / Certificación' },
  { value: 'cluster', label: 'Topología de Cluster & Nodos' },
  { value: 'shield', label: 'Escudo de Seguridad Criptográfica' },
  { value: 'code', label: 'Bloque de Código & Queries' },
];

const COLOR_THEMES: { value: DatabaseNewsTip['colorTheme']; label: string; badgeClass: string }[] = [
  { value: 'cyan', label: 'Cyan / Futurista', badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40' },
  { value: 'amber', label: 'Ámbar / Certificación', badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40' },
  { value: 'emerald', label: 'Esmeralda / Alta Disponibilidad', badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  { value: 'purple', label: 'Púrpura / Inteligencia Artificial', badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-400/40' },
  { value: 'rose', label: 'Rosa / Seguridad & Cifrado', badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40' },
  { value: 'blue', label: 'Azul / Tuning & Rendimiento', badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-400/40' },
];

export const DatabaseNewsTipsAdmin: React.FC<DatabaseNewsTipsAdminProps> = ({
  currentTheme = 'azul',
  onBackToOverview,
}) => {
  const themeDef = THEMES[currentTheme] || THEMES.azul;
  const { colors } = themeDef;

  const [tips, setTips] = useState<DatabaseNewsTip[]>(() => loadDatabaseNewsTips());
  const [editingTip, setEditingTip] = useState<DatabaseNewsTip | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [previewTip, setPreviewTip] = useState<DatabaseNewsTip | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form State for Create / Edit
  const [formCategory, setFormCategory] = useState<NewsTipCategory>('TIP');
  const [formEngine, setFormEngine] = useState<string>('Oracle 23ai');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formHighlightBadge, setFormHighlightBadge] = useState<string>('');
  const [formSummary, setFormSummary] = useState<string>('');
  const [formPoint1, setFormPoint1] = useState<string>('');
  const [formPoint2, setFormPoint2] = useState<string>('');
  const [formPoint3, setFormPoint3] = useState<string>('');
  const [formDiagram, setFormDiagram] = useState<DiagramType>('gauge');
  const [formColorTheme, setFormColorTheme] = useState<DatabaseNewsTip['colorTheme']>('cyan');

  const triggerToast = (msg: string) => {
    loginAudio.playSuccessNotificationSound();
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleOpenCreate = () => {
    setEditingTip(null);
    setFormCategory('RELEASE');
    setFormEngine('Oracle 23ai / PostgreSQL 17');
    setFormTitle('');
    setFormHighlightBadge('Lanzamiento 2026');
    setFormSummary('');
    setFormPoint1('');
    setFormPoint2('');
    setFormPoint3('');
    setFormDiagram('rocket');
    setFormColorTheme('purple');
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (tip: DatabaseNewsTip) => {
    setEditingTip(tip);
    setFormCategory(tip.category);
    setFormEngine(tip.engine);
    setFormTitle(tip.title);
    setFormHighlightBadge(tip.highlightBadge);
    setFormSummary(tip.summary);
    setFormPoint1(tip.keyPoints[0] || '');
    setFormPoint2(tip.keyPoints[1] || '');
    setFormPoint3(tip.keyPoints[2] || '');
    setFormDiagram(tip.diagramType);
    setFormColorTheme(tip.colorTheme);
    setIsCreateModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formSummary.trim()) {
      alert('Por favor completa el título y el resumen de la noticia o tip.');
      return;
    }

    const catDef = CATEGORY_OPTIONS.find((c) => c.value === formCategory);
    const keyPoints = [formPoint1, formPoint2, formPoint3].map((p) => p.trim()).filter(Boolean);

    let updatedList: DatabaseNewsTip[];

    if (editingTip) {
      // Update existing
      updatedList = tips.map((t) =>
        t.id === editingTip.id
          ? {
              ...t,
              category: formCategory,
              categoryLabel: catDef?.label || '💡 Tip de Base de Datos',
              engine: formEngine,
              title: formTitle,
              highlightBadge: formHighlightBadge,
              summary: formSummary,
              keyPoints,
              diagramType: formDiagram,
              colorTheme: formColorTheme,
              publishedDate: new Date().toISOString().split('T')[0],
            }
          : t
      );
      triggerToast('Noticia/Tip actualizada con éxito.');
    } else {
      // Create new
      const newTip: DatabaseNewsTip = {
        id: `tip-${Date.now()}`,
        category: formCategory,
        categoryLabel: catDef?.label || '💡 Tip de Base de Datos',
        engine: formEngine,
        title: formTitle,
        highlightBadge: formHighlightBadge || 'Nuevo Tip',
        summary: formSummary,
        keyPoints: keyPoints.length > 0 ? keyPoints : ['Optimización validada en laboratorio'],
        diagramType: formDiagram,
        colorTheme: formColorTheme,
        active: true,
        publishedDate: new Date().toISOString().split('T')[0],
        author: 'Administrador JREM',
      };
      updatedList = [newTip, ...tips];
      triggerToast('Nueva noticia/tip creada e incorporada al login.');
    }

    setTips(updatedList);
    saveDatabaseNewsTips(updatedList);
    setIsCreateModalOpen(false);
  };

  const handleToggleActive = (id: string) => {
    const updated = tips.map((t) => (t.id === id ? { ...t, active: !t.active } : t));
    setTips(updated);
    saveDatabaseNewsTips(updated);
    triggerToast('Estado de visibilidad en login actualizado.');
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`¿Eliminar la noticia/tip "${title}"?`)) {
      const updated = tips.filter((t) => t.id !== id);
      setTips(updated);
      saveDatabaseNewsTips(updated);
      triggerToast('Elemento eliminado del rotador de login.');
    }
  };

  const handleResetDefaults = () => {
    if (confirm('¿Restablecer la lista de noticias y tips de base de datos a los valores predeterminados?')) {
      const defs = resetDatabaseNewsTips();
      setTips(defs);
      triggerToast('Valores predeterminados restaurados.');
    }
  };

  const activeCount = tips.filter((t) => t.active).length;

  return (
    <div
      id="db-news-tips-admin"
      className="flex-1 flex flex-col h-full overflow-hidden select-none"
      style={{ backgroundColor: colors.fondo, color: colors.texto }}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl bg-emerald-500/90 text-white font-bold text-xs shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <header
        className="px-4 py-3 border-b flex-shrink-0 shadow-xs z-10"
        style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="p-2 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.indicador,
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight" style={{ color: colors.texto }}>
                  NOTICIAS, TIPS Y CERTIFICACIONES DE BASE DE DATOS (LOGIN)
                </h1>
                <span
                  className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: `${colors.indicador}18`,
                    borderColor: `${colors.indicador}40`,
                    color: colors.indicador,
                  }}
                >
                  Rotador de 15 Segundos
                </span>
              </div>
              <p className="text-[11px] font-medium opacity-75" style={{ color: colors.texto }}>
                Administra los tips técnicos, versiones de motores, certificaciones y novedades que rotan en la pantalla de inicio de sesión.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer hover:opacity-80 flex items-center gap-1.5"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
              title="Restablecer noticias y tips predeterminados"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Predeterminados</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
              style={{
                backgroundColor: colors.indicador,
                borderColor: colors.indicador,
                color: '#ffffff',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Noticia / Tip</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="mt-2.5 pt-2 border-t flex items-center justify-between text-xs opacity-85" style={{ borderColor: `${colors.borde}60` }}>
          <div className="flex items-center gap-4">
            <span>Total de Contenidos: <strong>{tips.length}</strong></span>
            <span className="text-emerald-400">Activos en Rotación: <strong>{activeCount}</strong> (Rotan cada 15s)</span>
            <span className="text-slate-400">Inactivos: <strong>{tips.length - activeCount}</strong></span>
          </div>
          <span className="text-[10.5px] font-mono text-cyan-300">
            Los cambios se reflejan inmediatamente en el login sin reiniciar el servidor
          </span>
        </div>
      </header>

      {/* Main Content: List of Tips / News Cards */}
      <main className="flex-1 p-4 overflow-y-auto space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {tips.map((tip, idx) => (
            <div
              key={tip.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between transition-all duration-200 shadow-md ${
                tip.active ? 'opacity-100 hover:scale-[1.01]' : 'opacity-50 grayscale hover:grayscale-0'
              }`}
              style={{
                backgroundColor: colors.superficie,
                borderColor: tip.active ? colors.borde : `${colors.borde}40`,
              }}
            >
              <div>
                {/* Card Top: Category & Active Toggle */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-cyan-300 border border-white/15">
                    {tip.categoryLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(tip.id)}
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                      tip.active
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {tip.active ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    <span>{tip.active ? 'En Rotación' : 'Oculto'}</span>
                  </button>
                </div>

                {/* Engine and Highlight Pill */}
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-amber-300">{tip.engine}</span>
                  <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200 border border-purple-500/30">
                    {tip.highlightBadge}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-sm font-black text-white leading-snug mb-1.5">
                  {tip.title}
                </h3>

                {/* Summary */}
                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {tip.summary}
                </p>

                {/* Key Points */}
                {tip.keyPoints && tip.keyPoints.length > 0 && (
                  <div className="p-2 rounded-xl bg-black/40 border border-white/10 space-y-1 text-[11px] mb-3">
                    {tip.keyPoints.map((pt, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-1.5 text-slate-300">
                        <span className="text-cyan-400 mt-0.5">▪</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Card Footer: Metadata and Edit/Delete Actions */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                <span className="font-mono">Diag: {tip.diagramType} · {tip.publishedDate}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(tip)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-cyan-300 border border-white/15 transition-colors cursor-pointer"
                    title="Editar noticia/tip"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(tip.id, tip.title)}
                    className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 transition-colors cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Create / Edit Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-[#0b101b] border border-cyan-500/40 shadow-2xl overflow-hidden text-slate-100 animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-black/40">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-black text-white">
                  {editingTip ? 'Editar Noticia / Tip de Base de Datos' : 'Nueva Noticia / Tip para Login'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveForm} className="p-4 sm:p-5 overflow-y-auto space-y-3.5 text-xs">
              {/* Category & Engine */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Categoría</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as NewsTipCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Motor / Ecosistema</label>
                  <input
                    type="text"
                    value={formEngine}
                    onChange={(e) => setFormEngine(e.target.value)}
                    placeholder="ej. Oracle 23ai, PostgreSQL 17, Galera"
                    required
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Título Llamativo</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="ej. Oracle 23ai: AI Vector Search & Búsqueda Semántica"
                  required
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                />
              </div>

              {/* Highlight Badge */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Insignia Destacada (Badge)</label>
                <input
                  type="text"
                  value={formHighlightBadge}
                  onChange={(e) => setFormHighlightBadge(e.target.value)}
                  placeholder="ej. AI Native + RAG DB, Examen 1Z0-084, Latencia < 1ms"
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                />
              </div>

              {/* Summary */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Resumen / Descripción</label>
                <textarea
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  rows={3}
                  placeholder="Explica de forma concisa el tip, la nueva característica o la recomendación técnica..."
                  required
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs leading-relaxed"
                />
              </div>

              {/* Key Points */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300">Puntos Clave / Métricas Destacadas (3)</label>
                <input
                  type="text"
                  value={formPoint1}
                  onChange={(e) => setFormPoint1(e.target.value)}
                  placeholder="Punto 1: ej. Búsqueda HNSW y IVF con latencias < 2ms"
                  className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                />
                <input
                  type="text"
                  value={formPoint2}
                  onChange={(e) => setFormPoint2(e.target.value)}
                  placeholder="Punto 2: ej. Integración directa con LLMs locales"
                  className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                />
                <input
                  type="text"
                  value={formPoint3}
                  onChange={(e) => setFormPoint3(e.target.value)}
                  placeholder="Punto 3: ej. Vistas de dualidad JSON relacional"
                  className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                />
              </div>

              {/* Diagram & Color Theme */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Diagrama / Icono Visual</label>
                  <select
                    value={formDiagram}
                    onChange={(e) => setFormDiagram(e.target.value as DiagramType)}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                  >
                    {DIAGRAM_OPTIONS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Color de Acento</label>
                  <select
                    value={formColorTheme}
                    onChange={(e) => setFormColorTheme(e.target.value as DatabaseNewsTip['colorTheme'])}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-white text-xs"
                  >
                    {COLOR_THEMES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar Noticia / Tip</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
