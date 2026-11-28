'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Film, Heart, MessageCircle, Play, Plus, Sparkles, TrendingUp } from 'lucide-react';
import api from '@/services/api';
import { useToast } from '@/components/ui/Toast';
import { useMediaSrc, compact } from './ShortsShared';

function Thumb({ item }) {
  const src = useMediaSrc(item?.src);
  if (!src) return <div className="absolute inset-0 bg-slate-800 animate-pulse" />;
  if (item.type === 'video') return <video src={src} muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" />;
  return <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />;
}

/** Botão "Seguir" + grade com as publicações públicas do trabalhador (perfil visto pelo cliente). */
export default function WorkerShortsSection({ workerId }) {
  const toast = useToast();
  const [shorts, setShorts] = useState([]);
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workerId) return;
    api.get(`/shorts/worker/${workerId}`).then((r) => {
      const list = r.data.shorts || [];
      setShorts(list);
      setFollowing(!!list[0]?.following);
      setFollowers(list[0]?.worker_followers || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [workerId]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    // Atualização otimista
    const nextState = !following;
    setFollowing(nextState);
    setFollowers(prev => prev + (nextState ? 1 : -1));

    try {
      const { data } = nextState ? await api.post(`/workers/${workerId}/follow`) : await api.delete(`/workers/${workerId}/follow`);
      setFollowing(data.following);
      setFollowers(data.followers);
      toast(data.following ? 'Você agora segue este profissional' : 'Você deixou de seguir', data.following ? 'success' : 'info');
    } catch (e) { 
      // Reverte em caso de erro
      setFollowing(!nextState);
      setFollowers(prev => prev + (nextState ? -1 : 1));
      toast(e.response?.data?.message || 'Não foi possível atualizar.', 'error'); 
    }
    finally { setBusy(false); }
  }

  if (loading) {
    return (
      <section className="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div className="h-6 w-32 bg-slate-200 rounded-md animate-pulse" />
          <div className="h-9 w-24 bg-slate-200 rounded-full animate-pulse" />
        </div>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-slate-100 rounded-2xl animate-pulse" style={{ aspectRatio: '9 / 13' }} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, type: 'spring' }}
      className="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 shadow-sm overflow-hidden relative"
    >
      {/* Fundo decorativo */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-100 to-transparent rounded-full blur-3xl -z-10 opacity-60 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-green-100 to-transparent rounded-full blur-3xl -z-10 opacity-60 pointer-events-none" />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 relative z-10">
        <div>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}>
              <Film size={20} className="text-orange-500" />
            </motion.div>
            Publicações
          </h2>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-xs text-slate-500 flex items-center gap-1.5 mt-1"
          >
            <TrendingUp size={13} className="text-green-500" />
            <span className="font-bold text-slate-700">{compact(followers)}</span> {followers === 1 ? 'seguidor' : 'seguidores'} 
            <span className="mx-1">·</span> 
            {shorts.length} {shorts.length === 1 ? 'publicação' : 'publicações'}
          </motion.p>
        </div>

        <motion.button
          onClick={toggle} 
          disabled={busy}
          whileHover={!busy ? { scale: 1.05, y: -2 } : {}}
          whileTap={!busy ? { scale: 0.95 } : {}}
          className={`relative overflow-hidden inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${
            following 
              ? 'bg-green-50 text-green-700 border border-green-200 shadow-[0_4px_15px_rgba(34,197,94,0.15)]' 
              : 'text-white shadow-[0_4px_20px_rgba(255,122,0,0.35)]'
          }`}
          style={following ? undefined : { background: 'linear-gradient(135deg,#FF7A00,#FF9A33)' }}
        >
          {/* Efeito de brilho passando no botão */}
          {!following && !busy && (
            <motion.span 
              className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg]"
              animate={{ x: ['-150%', '300%'] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut", repeatDelay: 1 }}
            />
          )}

          <AnimatePresence mode="wait">
            {following ? (
              <motion.span key="following" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-1.5">
                <Check size={16} /> Seguindo
              </motion.span>
            ) : (
              <motion.span key="follow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-1.5 relative z-10">
                <Plus size={16} /> Seguir
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {shorts.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-8 text-center"
        >
          <motion.div 
            animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3"
          >
            <Film size={28} className="text-slate-400" />
          </motion.div>
          <p className="text-sm font-bold text-slate-700">Nenhuma publicação ainda</p>
          <p className="text-xs text-slate-500 mt-1 max-w-[250px]">Este profissional ainda não publicou fotos ou vídeos.</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3 relative z-10">
          <AnimatePresence>
            {shorts.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: i * 0.08, type: 'spring', stiffness: 260, damping: 20 }}
                whileHover={{ scale: 1.03, y: -4 }}
                className="relative group"
              >
                <Link 
                  href={`/client/shorts?short=${s.id}`} 
                  className="relative block rounded-2xl overflow-hidden bg-slate-900 shadow-md group-hover:shadow-xl transition-shadow duration-300" 
                  style={{ aspectRatio: '9 / 13' }}
                >
                  <div className="absolute inset-0 group-hover:scale-110 transition-transform duration-700 ease-out">
                    <Thumb item={s.media[0]} />
                  </div>
                  
                  {/* Gradiente escuro para legibilidade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Ícone de play flutuante */}
                  {s.media_type === 'video' && (
                    <motion.div 
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      initial={false}
                    >
                      <motion.div 
                        whileHover={{ scale: 1.1 }}
                        className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                      >
                        <Play size={18} fill="#fff" className="ml-1" />
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Badge de vídeo no canto superior */}
                  {s.media_type === 'video' && (
                    <span className="absolute top-2 left-2 bg-black/40 backdrop-blur-md border border-white/20 rounded-full p-1.5 text-white">
                      <Play size={10} fill="#fff" />
                    </span>
                  )}
                  
                  {/* Métricas com efeito Glassmorphism */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <div className="flex items-center gap-2.5 text-white text-[11px] font-bold bg-black/30 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10">
                      <span className="inline-flex items-center gap-1">
                        <Heart size={12} className="text-pink-400" fill={s.liked_by_me ? "#F472B6" : "none"} />
                        {compact(s.likes_count)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle size={12} className="text-blue-300" />
                        {compact(s.comments_count)}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {shorts.length > 0 && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mt-6 relative z-10"
        >
          <Link 
            href={`/client/shorts?worker=${workerId}`} 
            className="inline-flex items-center gap-1.5 text-sm font-black text-orange-600 hover:text-orange-700 transition-colors group/link"
          >
            Assistir no feed 
            <motion.span 
              animate={{ x: [0, 5, 0] }} 
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              className="inline-block"
            >
              →
            </motion.span>
          </Link>
        </motion.div>
      )}
    </motion.section>
  );
}