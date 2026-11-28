'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Film, Heart, ImagePlus, Lock, MessageCircle, Pencil, Plus, Trash2, Users, X, Images, Play, TrendingUp } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Modal from '@/components/ui/Modal';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import { useToast } from '@/components/ui/Toast';
import { ShortCard, CommentsPanel, PlanChip, compact, timeAgo, useMediaSrc } from '@/components/shorts/ShortsShared';
import api from '@/services/api';
import { mediaStore } from '@/services/mediaStore';

const MAX_PHOTOS = 5;
const MAX_IMAGE_MB = 10;
const MAX_VIDEO_MB = 60;
const MAX_VIDEO_SECONDS = 60;

function Thumb({ item, style }) {
  const src = useMediaSrc(item?.src);
  if (!src) return <div style={{ ...style, background: '#1f2a1c' }} />;
  if (item.type === 'video') return <video src={src} muted playsInline preload="metadata" style={{ ...style, objectFit: 'cover', background: '#000' }} />;
  return <img src={src} alt="" style={{ ...style, objectFit: 'cover' }} />;
}

function videoDuration(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(v.duration); };
    v.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Vídeo inválido')); };
    v.src = url;
  });
}

export default function WorkerShortsPage() {
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  const toast = useToast();

  const [data, setData] = useState({ shorts: [], plan_slug: 'formiga', stats: null });
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState(null); // null | { mode:'create' } | { mode:'edit', short }
  const [preview, setPreview] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [commentsFor, setCommentsFor] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data: d } = await api.get('/shorts/mine');
      setData(d);
    } catch { toast('Erro ao carregar suas publicações', 'error'); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { load(); }, [load]);

  const top = useMemo(() => [...data.shorts].sort((a, b) => b.views + b.likes_count * 5 - (a.views + a.likes_count * 5))[0], [data.shorts]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/shorts/${toDelete.id}`);
      toast('Publicação removida.', 'success');
      setToDelete(null);
      load();
    } catch (e) { toast(e.response?.data?.message || 'Não foi possível remover.', 'error'); }
    finally { setDeleting(false); }
  }

  const card = { background: theme.cardBg, border: `1px solid ${theme.cardBorder}`, borderRadius: 18, color: theme.text };
  const stats = data.stats;

  return (
    <DashboardLayout>
      <div style={{ padding: '24px clamp(16px,3vw,32px) 96px', color: theme.text }}>
        {/* cabeçalho */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontWeight: 900, fontSize: 'clamp(26px,4vw,36px)', margin: 0, lineHeight: 1.1 }}>
              Minhas <span style={{ background: 'linear-gradient(90deg,#FF7A00,#22D31B)', WebkitBackgroundClip: 'text', color: 'transparent' }}>publicações</span>
            </h1>
            <p style={{ margin: '6px 0 0', color: theme.textMuted, fontSize: 14, maxWidth: 560 }}>
              Fotos e vídeos dos seus serviços. Tudo que você publica fica <strong>público</strong> e aparece nos Shorts de todos os clientes.
            </p>
          </div>
          <button onClick={() => setEditor({ mode: 'create' })} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 22px', borderRadius: 14, border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 800, fontSize: 14, background: 'linear-gradient(135deg,#FF7A00,#FF9A33)', boxShadow: '0 8px 22px rgba(255,122,0,0.35)' }}>
            <Plus size={18} /> Nova publicação
          </button>
        </div>

        {/* estatísticas por plano */}
        {stats ? (
          <div style={{ ...card, padding: 16, marginBottom: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <TrendingUp size={18} color="#22D31B" /><strong style={{ fontSize: 14 }}>Desempenho</strong><PlanChip slug={data.plan_slug} small />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 10 }}>
              {[
                [Eye, 'Visualizações', stats.views, '#3B82F6'],
                [Heart, 'Curtidas', stats.likes, '#FF3D5A'],
                [MessageCircle, 'Comentários', stats.comments, '#FF7A00'],
                [Users, 'Seguidores', stats.followers, '#22D31B'],
              ].map(([Ic, label, val, color]) => (
                <div key={label} style={{ padding: 12, borderRadius: 14, background: darkMode ? 'rgba(255,255,255,0.04)' : '#f6f6f1' }}>
                  <Ic size={16} color={color} />
                  <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 22, fontWeight: 700, marginTop: 4 }}>{compact(val)}</div>
                  <div style={{ fontSize: 12, color: theme.textMuted }}>{label}</div>
                </div>
              ))}
            </div>
            {stats.advanced && data.shorts.length > 0 && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${theme.line}`, display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 13, color: theme.textMuted }}>
                <span>Engajamento: <strong style={{ color: theme.text }}>{stats.views ? (((stats.likes + stats.comments) / stats.views) * 100).toFixed(1) : '0.0'}%</strong></span>
                <span>Média de views por publicação: <strong style={{ color: theme.text }}>{Math.round(stats.views / data.shorts.length)}</strong></span>
                {top && <span>Destaque: <strong style={{ color: theme.text }}>{(top.caption || 'Publicação').slice(0, 40)}</strong></span>}
              </div>
            )}
          </div>
        ) : (
          <div style={{ ...card, padding: 16, marginBottom: 22, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 14, color: theme.textMuted }}>
              <Lock size={18} color="#FF7A00" /> Estatísticas das publicações estão disponíveis a partir do plano <strong style={{ color: theme.text }}>Operária</strong>.
            </span>
            <Link href="/worker/plans" style={{ fontSize: 13, fontWeight: 800, color: '#fff', padding: '8px 16px', borderRadius: 999, background: 'linear-gradient(135deg,#FF7A00,#22D31B)' }}>Ver planos</Link>
          </div>
        )}

        {/* grade */}
        {loading ? (
          <p style={{ color: theme.textMuted }}>Carregando…</p>
        ) : data.shorts.length === 0 ? (
          <div style={{ ...card, padding: '48px 20px', textAlign: 'center' }}>
            <Film size={46} color="#FF7A00" />
            <h2 style={{ margin: '12px 0 6px', fontSize: 19, fontWeight: 800 }}>Você ainda não publicou nada</h2>
            <p style={{ margin: '0 auto 18px', maxWidth: 380, color: theme.textMuted, fontSize: 14 }}>Mostre seus serviços em foto ou vídeo. Clientes veem, comentam, seguem você e entram em contato direto.</p>
            <button onClick={() => setEditor({ mode: 'create' })} style={{ padding: '11px 24px', borderRadius: 999, border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 800, background: 'linear-gradient(135deg,#FF7A00,#FF9A33)' }}>Criar primeira publicação</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 16 }}>
            <AnimatePresence>
              {data.shorts.map((s) => (
                <motion.article key={s.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} style={{ ...card, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <button onClick={() => setPreview(s)} aria-label="Visualizar como o cliente vê" style={{ position: 'relative', border: 'none', padding: 0, cursor: 'pointer', aspectRatio: '9 / 13', background: '#000' }}>
                    <Thumb item={s.media[0]} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
                    <span style={{ position: 'absolute', top: 8, left: 8, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 800, color: '#fff', background: 'rgba(0,0,0,0.55)', borderRadius: 999, padding: '3px 9px' }}>
                      {s.media_type === 'video' ? <><Play size={11} fill="#fff" /> Vídeo</> : s.media_type === 'carousel' ? <><Images size={11} /> {s.media.length} fotos</> : <><ImagePlus size={11} /> Foto</>}
                    </span>
                  </button>
                  <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 13, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 35 }}>{s.caption || <em style={{ color: theme.textMuted }}>Sem legenda</em>}</p>
                    <div style={{ display: 'flex', gap: 12, fontSize: 12, color: theme.textMuted, flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Heart size={13} />{compact(s.likes_count)}</span>
                      <button onClick={() => setCommentsFor(s)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', fontSize: 'inherit' }}><MessageCircle size={13} />{compact(s.comments_count)}</button>
                      {stats && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Eye size={13} />{compact(s.views)}</span>}
                      <span style={{ marginLeft: 'auto' }}>{timeAgo(s.created_at)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <button onClick={() => setEditor({ mode: 'edit', short: s })} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0', borderRadius: 10, border: `1px solid ${theme.line}`, background: 'transparent', color: theme.text, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}><Pencil size={14} /> Editar</button>
                      <button onClick={() => setToDelete(s)} aria-label="Remover" style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.08)', color: '#EF4444', cursor: 'pointer' }}><Trash2 size={15} /></button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* editor */}
      <ShortEditor
        key={editor ? `${editor.mode}-${editor.short?.id || 'new'}` : 'closed'}
        state={editor} onClose={() => setEditor(null)} onSaved={() => { setEditor(null); load(); }}
      />

      {/* visualização pública */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Assim os clientes veem" size="sm">
        {preview && (
          <div style={{ height: 'min(70dvh,620px)', aspectRatio: '9 / 16', maxWidth: '100%', margin: '0 auto' }}>
            <ShortCard short={preview} active muted onToggleMute={() => {}} readOnly onOpenComments={() => { setCommentsFor(preview); }} compactMode />
          </div>
        )}
      </Modal>

      {/* confirmação de remoção */}
      <Modal open={!!toDelete} onClose={() => !deleting && setToDelete(null)} title="Remover publicação?" size="sm">
        <p style={{ color: theme.textMuted, fontSize: 14, marginTop: 0 }}>Ela deixa de aparecer para todos os clientes e os comentários e curtidas também são apagados. Essa ação não pode ser desfeita.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={() => setToDelete(null)} disabled={deleting} style={{ padding: '10px 18px', borderRadius: 12, border: `1px solid ${theme.line}`, background: 'transparent', color: theme.text, fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
          <button onClick={confirmDelete} disabled={deleting} style={{ padding: '10px 18px', borderRadius: 12, border: 'none', background: '#EF4444', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{deleting ? 'Removendo…' : 'Remover'}</button>
        </div>
      </Modal>

      <CommentsPanel short={commentsFor ? data.shorts.find((s) => s.id === commentsFor.id) || commentsFor : null} open={!!commentsFor} onClose={() => setCommentsFor(null)} onCountChange={(id, n) => setData((d) => ({ ...d, shorts: d.shorts.map((s) => (s.id === id ? { ...s, comments_count: n } : s)) }))} />
    </DashboardLayout>
  );
}

/* ─── criar / editar ────────────────────────────────────────────── */
function ShortEditor({ state, onClose, onSaved }) {
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  const toast = useToast();
  const editing = state?.mode === 'edit';
  const [caption, setCaption] = useState(state?.short?.caption || '');
  const [items, setItems] = useState(() => (state?.short?.media || []).map((m) => ({ type: m.type, src: m.src })));
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const hasVideo = items.some((i) => i.type === 'video');

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const videos = files.filter((f) => f.type.startsWith('video/'));
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (!videos.length && !images.length) { toast('Escolha fotos ou vídeos.', 'warning'); return; }

    if (videos.length) {
      const f = videos[0];
      if (f.size > MAX_VIDEO_MB * 1048576) { toast(`O vídeo passa de ${MAX_VIDEO_MB} MB.`, 'warning'); return; }
      try {
        const d = await videoDuration(f);
        if (d > MAX_VIDEO_SECONDS + 0.5) { toast(`O vídeo deve ter no máximo ${MAX_VIDEO_SECONDS}s.`, 'warning'); return; }
      } catch { toast('Não foi possível ler esse vídeo.', 'error'); return; }
      if (items.length && !hasVideo) toast('Vídeo substitui as fotos: ele é publicado sozinho.', 'info');
      if (videos.length > 1 || images.length) toast('Foi usado só o primeiro vídeo.', 'info');
      setItems([{ type: 'video', file: f, preview: URL.createObjectURL(f) }]);
      return;
    }

    const base = hasVideo ? [] : items;
    if (hasVideo) toast('Fotos substituem o vídeo atual.', 'info');
    const room = MAX_PHOTOS - base.length;
    if (images.length > room) toast(`Máximo de ${MAX_PHOTOS} fotos por publicação.`, 'warning');
    const accepted = [];
    for (const f of images.slice(0, Math.max(0, room))) {
      if (f.size > MAX_IMAGE_MB * 1048576) { toast(`“${f.name}” passa de ${MAX_IMAGE_MB} MB.`, 'warning'); continue; }
      accepted.push({ type: 'image', file: f, preview: URL.createObjectURL(f) });
    }
    setItems([...base, ...accepted]);
  }

  const removeItem = (idx) => setItems((l) => l.filter((_, i) => i !== idx));

  async function save() {
    if (!items.length) { toast('Adicione ao menos uma foto ou vídeo.', 'warning'); return; }
    setSaving(true);
    const savedNow = [];
    try {
      const media = [];
      for (const it of items) {
        if (it.file) { const src = await mediaStore.save(it.file); savedNow.push(src); media.push({ type: it.type, src }); }
        else media.push({ type: it.type, src: it.src });
      }
      if (editing) await api.put(`/shorts/${state.short.id}`, { caption, media });
      else await api.post('/shorts', { caption, media });
      toast(editing ? 'Publicação atualizada!' : 'Publicado! Já aparece para os clientes.', 'success');
      onSaved();
    } catch (e) {
      await Promise.all(savedNow.map((s) => mediaStore.remove(s)));
      toast(e.response?.data?.message || 'Não foi possível salvar. Verifique o espaço do navegador.', 'error');
    } finally { setSaving(false); }
  }

  return (
    <Modal open={!!state} onClose={() => !saving && onClose()} title={editing ? 'Editar publicação' : 'Nova publicação'} size="md">
      <input ref={fileRef} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
        {items.map((it, i) => (
          <div key={i} style={{ position: 'relative', width: 96, height: 128, borderRadius: 12, overflow: 'hidden', background: '#000', border: `1px solid ${theme.line}` }}>
            <Thumb item={{ type: it.type, src: it.preview || it.src }} style={{ width: '100%', height: '100%' }} />
            {it.type === 'video' && <span style={{ position: 'absolute', bottom: 4, left: 4, fontSize: 10, fontWeight: 800, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 6, padding: '1px 6px' }}>VÍDEO</span>}
            <button onClick={() => removeItem(i)} aria-label="Remover mídia" style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,0.7)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={13} /></button>
          </div>
        ))}
        {(hasVideo ? false : items.length < MAX_PHOTOS) && (
          <button onClick={() => fileRef.current?.click()} style={{ width: 96, height: 128, borderRadius: 12, border: `2px dashed ${theme.line}`, background: 'transparent', color: theme.textMuted, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
            <ImagePlus size={24} color="#FF7A00" />{items.length ? 'Adicionar' : 'Foto ou vídeo'}
          </button>
        )}
        {hasVideo && (
          <button onClick={() => fileRef.current?.click()} style={{ alignSelf: 'center', padding: '8px 14px', borderRadius: 10, border: `1px solid ${theme.line}`, background: 'transparent', color: theme.text, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Trocar mídia</button>
        )}
      </div>
      <p style={{ margin: '0 0 14px', fontSize: 12, color: theme.textMuted }}>Até {MAX_PHOTOS} fotos (carrossel) <em>ou</em> 1 vídeo de até {MAX_VIDEO_SECONDS}s. Formato vertical funciona melhor.</p>

      <label style={{ fontSize: 13, fontWeight: 700, color: theme.text }}>Legenda</label>
      <textarea
        value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={500} rows={3} placeholder="Conte o que foi feito, o antes e depois, a região que você atende…"
        style={{ width: '100%', marginTop: 6, borderRadius: 12, border: `1px solid ${theme.line}`, background: darkMode ? 'rgba(255,255,255,0.05)' : '#fafaf7', color: theme.text, padding: 12, fontSize: 14, resize: 'vertical', outline: 'none' }}
      />
      <div style={{ textAlign: 'right', fontSize: 11, color: theme.textMuted }}>{caption.length}/500</div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
        <button onClick={onClose} disabled={saving} style={{ padding: '10px 18px', borderRadius: 12, border: `1px solid ${theme.line}`, background: 'transparent', color: theme.text, fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
        <button onClick={save} disabled={saving || !items.length} style={{ padding: '10px 22px', borderRadius: 12, border: 'none', color: '#fff', fontWeight: 800, cursor: 'pointer', background: 'linear-gradient(135deg,#FF7A00,#FF9A33)', opacity: saving || !items.length ? 0.55 : 1 }}>
          {saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Publicar'}
        </button>
      </div>
    </Modal>
  );
}
