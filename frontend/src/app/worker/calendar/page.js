'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Inbox,
  MapPin,
  Pencil,
  Plus,
  RotateCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import { formatCurrency } from '@/utils/formatters';
import api from '@/services/api';

function getMonthDays(year, month) {
  return {
    first: new Date(year, month, 1).getDay(),
    total: new Date(year, month + 1, 0).getDate(),
  };
}

function toDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const NOTE_COLORS = [
  { name: 'Laranja', value: '#FF7A00' },
  { name: 'Vermelho', value: '#E5484D' },
  { name: 'Roxo', value: '#805AD5' },
  { name: 'Verde', value: '#169873' },
  { name: 'Azul', value: '#2878D0' },
];

export default function WorkerCalendarPage() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(today.getDate());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState({});
  const [notesLoadedFor, setNotesLoadedFor] = useState(null);
  const [notesError, setNotesError] = useState('');
  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0].value);
  const [confirmDeleteNote, setConfirmDeleteNote] = useState(false);
  const noteStorageKey = user?.id ? `movipay-calendar-notes:${user.id}` : null;
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  useEffect(() => {
    if (!noteStorageKey) return;
    setNotesError('');
    try {
      const saved = window.localStorage.getItem(noteStorageKey);
      const parsed = saved ? JSON.parse(saved) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Formato de anotações inválido.');
      }
      setNotes(parsed);
      setNotesLoadedFor(noteStorageKey);
    } catch (storageError) {
      console.error('Não foi possível carregar as anotações do calendário.', storageError);
      setNotesError('Não foi possível acessar suas anotações salvas neste dispositivo.');
      setNotesLoadedFor(null);
    }
  }, [noteStorageKey]);

  useEffect(() => {
    if (!noteStorageKey || notesLoadedFor !== noteStorageKey || notesError) return;
    try {
      window.localStorage.setItem(noteStorageKey, JSON.stringify(notes));
    } catch (storageError) {
      console.error('Não foi possível salvar as anotações do calendário.', storageError);
      setNotesError('Não foi possível salvar sua anotação. Verifique o espaço disponível no navegador.');
    }
  }, [noteStorageKey, notes, notesLoadedFor, notesError]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/calendar/events', { params: { month: monthStr } });
      const loadedEvents = Array.isArray(response.data.events) ? response.data.events : [];
      setEvents(loadedEvents.map(event => {
        const eventDate = String(event.event_date || '');
        const parsedDate = new Date(eventDate);
        if (!eventDate || Number.isNaN(parsedDate.getTime())) {
          throw new Error('A API retornou um compromisso sem data válida.');
        }

        const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(eventDate)
          ? eventDate
          : toDateKey(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate());
        const timeStart = event.time_start || (/T/.test(eventDate)
          ? `${String(parsedDate.getHours()).padStart(2, '0')}:${String(parsedDate.getMinutes()).padStart(2, '0')}`
          : '');

        return { ...event, event_date: dateKey, time_start: timeStart };
      }));
    } catch (requestError) {
      console.error('Não foi possível carregar os eventos do calendário.', requestError);
      setEvents([]);
      setError('Não foi possível carregar sua agenda. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [monthStr]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function changeMonth(direction) {
    const next = new Date(year, month + direction, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
    setSelected(1);
  }

  function goToToday() {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setSelected(today.getDate());
  }

  function openNoteEditor() {
    setNoteText(selectedNote?.text || '');
    setNoteColor(selectedNote?.color || NOTE_COLORS[0].value);
    setConfirmDeleteNote(false);
    setNoteEditorOpen(true);
  }

  function saveNote() {
    const text = noteText.trim();
    if (!text || !canEditNotes) return;
    setNotes(current => ({ ...current, [selectedDate]: { text, color: noteColor } }));
    setNoteEditorOpen(false);
    setConfirmDeleteNote(false);
  }

  function deleteNote() {
    setNotes(current => {
      const next = { ...current };
      delete next[selectedDate];
      return next;
    });
    setNoteEditorOpen(false);
    setConfirmDeleteNote(false);
  }

  const { first, total } = getMonthDays(year, month);
  const selectedDate = toDateKey(year, month, selected);
  const selectedNote = notes[selectedDate];
  const canEditNotes = Boolean(noteStorageKey && notesLoadedFor === noteStorageKey && !notesError);
  const dayEvents = events
    .filter(event => event.event_date === selectedDate)
    .sort((a, b) => String(a.time_start || '').localeCompare(String(b.time_start || '')));

  const eventDays = useMemo(() => {
    const counts = {};
    events.forEach(event => {
      counts[event.event_date] = (counts[event.event_date] || 0) + 1;
    });
    return counts;
  }, [events]);

  const orderedEvents = useMemo(
    () => [...events].sort((a, b) => {
      const dateOrder = String(a.event_date || '').localeCompare(String(b.event_date || ''));
      return dateOrder || String(a.time_start || '').localeCompare(String(b.time_start || ''));
    }),
    [events],
  );
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const currentTime = `${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}`;
  const nextEvent = orderedEvents.find(event =>
    event.event_date > todayKey
    || (event.event_date === todayKey && String(event.time_start || '') >= currentTime),
  );
  const occupiedDays = Object.keys(eventDays).length;
  const monthTotal = events.reduce((sum, event) => sum + (Number(event.price) || 0), 0);

  const cardStyle = {
    background: theme.cardBg,
    border: `1px solid ${theme.cardBorder}`,
    borderRadius: 24,
    boxShadow: darkMode ? '0 18px 50px rgba(0,0,0,0.12)' : '0 18px 50px rgba(28,38,27,0.055)',
  };

  return (
    <DashboardLayout>
      <main className="wk-calendar-page" style={{ maxWidth: 1180, margin: '0 auto', padding: '30px 22px 64px', fontFamily: 'var(--body)' }}>
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="wk-calendar-header"
          style={{ marginBottom: 26 }}
        >
          <div>
            <div className="wk-calendar-eyebrow" style={{ color: '#FF7A00' }}>
              <Sparkles size={14} /> SUA ROTINA, EM HARMONIA
            </div>
            <h1 style={{ color: theme.text, fontFamily: 'var(--display)', fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1.08, letterSpacing: '-0.045em', margin: '10px 0 8px' }}>
              Agenda <span style={{ color: '#FF7A00', fontStyle: 'italic' }}>em dia.</span>
            </h1>
            <p style={{ color: theme.textMuted, margin: 0, fontSize: '0.92rem' }}>
              Organize seus compromissos e aproveite melhor cada momento.
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={goToToday}
            className="wk-today-button"
            style={{ color: theme.text, border: `1px solid ${theme.cardBorder}`, background: theme.cardBg }}
          >
            <CalendarDays size={16} /> Ir para hoje
          </motion.button>
        </motion.header>

        <section className="wk-calendar-stats" aria-label="Resumo da agenda">
          {[
            { label: 'Compromissos no mês', value: events.length, caption: 'na sua agenda', icon: CalendarCheck2, tone: '#FF7A00' },
            { label: 'Dias com atividade', value: occupiedDays, caption: `de ${new Date(year, month + 1, 0).getDate()} dias`, icon: CalendarDays, tone: '#22A67A' },
            {
              label: 'Próximo compromisso',
              value: nextEvent ? nextEvent.time_start || 'Agendado' : '—',
              caption: nextEvent ? `${nextEvent.title} · ${new Date(`${nextEvent.event_date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}` : 'Tudo livre por enquanto',
              icon: Clock3,
              tone: '#6B7CFF',
            },
            { label: 'Valor previsto', value: formatCurrency(monthTotal), caption: 'em serviços agendados', icon: Sparkles, tone: '#E8A322' },
          ].map((stat, index) => {
            const StatIcon = stat.icon;
            return (
              <motion.article
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + index * 0.07 }}
                className="wk-calendar-stat"
                style={{ ...cardStyle, padding: '17px 18px' }}
              >
                <div className="wk-stat-icon" style={{ background: `${stat.tone}18`, color: stat.tone }}><StatIcon size={17} /></div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ color: theme.textMuted, fontSize: '0.72rem', fontWeight: 600, margin: '0 0 6px' }}>{stat.label}</p>
                  <p className="wk-stat-value" style={{ color: theme.text, margin: 0 }}>{stat.value}</p>
                  <p className="wk-stat-caption" style={{ color: theme.textMuted, margin: '4px 0 0' }}>{stat.caption}</p>
                </div>
              </motion.article>
            );
          })}
        </section>

        <section className="wk-calendar-layout">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            style={{ ...cardStyle, padding: 'clamp(18px, 3vw, 28px)' }}
          >
            <div className="wk-month-heading">
              <div>
                <p style={{ color: theme.textMuted, margin: '0 0 4px', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Visualização mensal</p>
                <h2 style={{ color: theme.text, fontFamily: 'var(--display)', fontSize: '1.55rem', margin: 0, letterSpacing: '-0.03em' }}>{MONTHS[month]} <span style={{ color: theme.textMuted, fontWeight: 500 }}>{year}</span></h2>
              </div>
              <div className="wk-month-controls">
                <motion.button type="button" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} onClick={() => changeMonth(-1)} aria-label="Mês anterior" style={{ color: theme.text, background: theme.bgAlt, border: `1px solid ${theme.cardBorder}` }}>
                  <ChevronLeft size={18} />
                </motion.button>
                <motion.button type="button" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} onClick={() => changeMonth(1)} aria-label="Próximo mês" style={{ color: theme.text, background: theme.bgAlt, border: `1px solid ${theme.cardBorder}` }}>
                  <ChevronRight size={18} />
                </motion.button>
              </div>
            </div>

            <div className="wk-calendar-grid" role="grid" aria-label={`${MONTHS[month]} ${year}`}>
              {DAYS.map(day => (
                <div key={day} role="columnheader" className="wk-day-label" style={{ color: theme.textMuted }}>{day}</div>
              ))}
              {[...Array(first)].map((_, index) => <div key={`empty-${index}`} aria-hidden="true" />)}
              {[...Array(total)].map((_, index) => {
                const day = index + 1;
                const dateKey = toDateKey(year, month, day);
                const isToday = dateKey === todayKey;
                const isSelected = day === selected;
                const count = eventDays[dateKey] || 0;
                const note = notes[dateKey];
                return (
                  <motion.button
                    key={day}
                    type="button"
                    role="gridcell"
                    aria-label={`${day} de ${MONTHS[month]}${count ? `, ${count} compromisso${count === 1 ? '' : 's'}` : ''}${note ? ', com anotação pessoal' : ''}`}
                    aria-pressed={isSelected}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setSelected(day)}
                    className={`wk-calendar-day${isSelected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}${count ? ' has-events' : ''}`}
                    style={{
                      color: isSelected ? '#fff' : isToday ? '#FF7A00' : theme.text,
                      background: isSelected ? 'linear-gradient(145deg, #FF8A1D, #F36C00)' : note ? `${note.color}18` : isToday ? 'rgba(255,122,0,0.09)' : 'transparent',
                      boxShadow: isSelected ? '0 8px 18px rgba(255,122,0,0.25)' : 'none',
                    }}
                  >
                    <span>{day}</span>
                    {count > 0 && (
                      <span className="wk-event-dots" aria-hidden="true">
                        {[...Array(Math.min(count, 3))].map((_, dot) => (
                          <i key={dot} style={{ background: isSelected ? '#fff' : '#FF7A00' }} />
                        ))}
                        {note && <i className="wk-personal-note-dot" style={{ background: isSelected ? '#fff' : note.color }} />}
                      </span>
                    )}
                    {count === 0 && note && (
                      <span className="wk-event-dots" aria-hidden="true">
                        <i className="wk-personal-note-dot" style={{ background: isSelected ? '#fff' : note.color }} />
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            <div className="wk-calendar-legend" style={{ borderTop: `1px solid ${theme.cardBorder}`, color: theme.textMuted }}>
              <span><i style={{ background: '#FF7A00' }} /> Compromisso</span>
              <span><i className="wk-note-legend" /> Anotação pessoal</span>
              <span><i className="wk-today-legend" /> Hoje</span>
              <span className="wk-month-total">{events.length} {events.length === 1 ? 'compromisso' : 'compromissos'} no mês</span>
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18 }}
            style={{ ...cardStyle, padding: '24px 22px', minHeight: 390 }}
          >
            <div className="wk-agenda-top">
              <div>
                <p style={{ color: '#FF7A00', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 7px' }}>Sua agenda</p>
                <h2 style={{ color: theme.text, fontFamily: 'var(--display)', fontSize: '1.28rem', lineHeight: 1.2, margin: 0, textTransform: 'capitalize' }}>
                  {new Date(year, month, selected).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h2>
              </div>
              <motion.span key={dayEvents.length} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="wk-agenda-count" style={{ color: '#FF7A00', background: 'rgba(255,122,0,0.1)' }}>
                {dayEvents.length}
              </motion.span>
            </div>

            <div className="wk-agenda-list">
              {loading ? (
                <div className="wk-agenda-skeletons" aria-label="Carregando compromissos">
                  {[0, 1, 2].map(item => (
                    <div key={item} className="wk-agenda-skeleton" style={{ background: theme.bgAlt, borderColor: theme.cardBorder }}>
                      <i style={{ background: theme.line }} /><span style={{ background: theme.line }} /><span style={{ background: theme.line }} />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="wk-agenda-empty">
                  <div className="wk-empty-icon" style={{ color: '#D9534F', background: 'rgba(217,83,79,0.1)' }}><RotateCw size={22} /></div>
                  <p style={{ color: theme.text, fontWeight: 700, margin: '12px 0 5px' }}>Ops, algo deu errado</p>
                  <p style={{ color: theme.textMuted, fontSize: '0.82rem', lineHeight: 1.5, margin: '0 0 14px' }}>{error}</p>
                  <button type="button" onClick={loadEvents} className="wk-retry-button">Tentar novamente <ArrowRight size={14} /></button>
                </div>
              ) : dayEvents.length === 0 ? (
                <AnimatePresence mode="wait">
                  <motion.div key="empty" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="wk-agenda-empty">
                    <div className="wk-empty-icon" style={{ color: '#FF7A00', background: 'rgba(255,122,0,0.1)' }}><Inbox size={23} /></div>
                    <p style={{ color: theme.text, fontWeight: 700, margin: '12px 0 5px' }}>Dia livre por aqui</p>
                    <p style={{ color: theme.textMuted, fontSize: '0.82rem', lineHeight: 1.5, margin: 0 }}>Nenhum compromisso marcado. Um bom momento para respirar ou organizar a semana.</p>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div key={selectedDate} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="wk-agenda-events">
                    {dayEvents.map((event, index) => (
                      <motion.article
                        key={event.id || `${event.event_date}-${event.time_start}-${index}`}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.06 }}
                        className="wk-event-card"
                        style={{ background: theme.bgAlt, borderColor: theme.cardBorder }}
                      >
                        <div className="wk-event-time" style={{ color: '#FF7A00', borderColor: 'rgba(255,122,0,0.22)' }}>
                          <Clock3 size={14} />
                          <span>{event.time_start || 'Horário a definir'}</span>
                        </div>
                        <h3 style={{ color: theme.text }}>{event.title}</h3>
                        {event.client_name && <p className="wk-event-client" style={{ color: theme.textMuted }}>{event.client_name}</p>}
                        {(event.time_start || event.time_end) && (
                          <p className="wk-event-detail" style={{ color: theme.textMuted }}>
                            <Clock3 size={13} /> {event.time_start || '--:--'}{event.time_end ? ` – ${event.time_end}` : ''}
                          </p>
                        )}
                        {event.address && (
                          <p className="wk-event-detail" style={{ color: theme.textMuted }}>
                            <MapPin size={13} /> <span>{event.address}</span>
                          </p>
                        )}
                        {event.price !== null && event.price !== undefined && event.price !== '' && (
                          <p className="wk-event-price">{formatCurrency(Number(event.price) || 0)}</p>
                        )}
                      </motion.article>
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            <section className="wk-personal-note" aria-label="Anotação pessoal do dia">
              <div className="wk-note-heading">
                <div>
                  <p style={{ color: theme.textMuted, fontSize: '0.67rem', fontWeight: 800, letterSpacing: '0.1em', margin: 0 }}>ANOTAÇÃO PESSOAL</p>
                  <p style={{ color: theme.textMuted, fontSize: '0.72rem', margin: '4px 0 0' }}>Lembretes só para você</p>
                </div>
                {!noteEditorOpen && canEditNotes && (
                  <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={openNoteEditor} className="wk-note-action" style={{ color: selectedNote ? selectedNote.color : '#FF7A00' }}>
                    {selectedNote ? <Pencil size={14} /> : <Plus size={15} />}
                    {selectedNote ? 'Editar' : 'Adicionar'}
                  </motion.button>
                )}
              </div>

              {notesError && <p className="wk-note-error" role="alert">{notesError}</p>}

              {noteEditorOpen ? (
                <div className="wk-note-editor">
                  <label htmlFor="wk-note-text" style={{ color: theme.text }}>O que você quer lembrar?</label>
                  <textarea
                    id="wk-note-text"
                    value={noteText}
                    onChange={event => setNoteText(event.target.value)}
                    maxLength={240}
                    placeholder="Ex.: comprar materiais, ligar para cliente..."
                    rows={3}
                    autoFocus
                    style={{ color: theme.text, background: theme.bgAlt, borderColor: theme.cardBorder }}
                  />
                  <div className="wk-note-color-label" style={{ color: theme.textMuted }}>Escolha uma cor</div>
                  <div className="wk-note-colors" role="group" aria-label="Cor da anotação">
                    {NOTE_COLORS.map(color => (
                      <button
                        key={color.value}
                        type="button"
                        aria-label={color.name}
                        aria-pressed={noteColor === color.value}
                        onClick={() => setNoteColor(color.value)}
                        className={`wk-note-color${noteColor === color.value ? ' is-active' : ''}`}
                        style={{ background: color.value }}
                      />
                    ))}
                  </div>
                  {confirmDeleteNote ? (
                    <div className="wk-note-confirm">
                      <span style={{ color: theme.textMuted }}>Excluir esta anotação?</span>
                      <button type="button" onClick={() => setConfirmDeleteNote(false)} className="wk-note-cancel-delete">Cancelar</button>
                      <button type="button" onClick={deleteNote} className="wk-note-delete-confirm">Excluir</button>
                    </div>
                  ) : (
                    <div className="wk-note-form-actions">
                      {selectedNote && <button type="button" onClick={() => setConfirmDeleteNote(true)} className="wk-note-delete"><Trash2 size={14} /> Excluir</button>}
                      <button type="button" onClick={() => setNoteEditorOpen(false)} className="wk-note-cancel"><X size={14} /> Cancelar</button>
                      <button type="button" disabled={!noteText.trim()} onClick={saveNote} className="wk-note-save"><Save size={14} /> Salvar</button>
                    </div>
                  )}
                  <p className="wk-note-character-count" style={{ color: theme.textMuted }}>{noteText.length}/240</p>
                </div>
              ) : selectedNote ? (
                <motion.div
                  key={`${selectedDate}-${selectedNote.text}`}
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="wk-note-display"
                  style={{ background: `${selectedNote.color}12`, borderColor: `${selectedNote.color}45` }}
                >
                  <span className="wk-note-color-mark" style={{ background: selectedNote.color }} />
                  <p style={{ color: theme.text }}>{selectedNote.text}</p>
                </motion.div>
              ) : (
                <p className="wk-note-empty" style={{ color: theme.textMuted }}>Marque esse dia com um lembrete ou uma ideia.</p>
              )}
            </section>

            {!loading && !error && dayEvents.length > 0 && (
              <div className="wk-agenda-footer" style={{ borderTop: `1px solid ${theme.cardBorder}`, color: theme.textMuted }}>
                <CalendarCheck2 size={15} /> Você tem {dayEvents.length} compromisso{dayEvents.length === 1 ? '' : 's'} neste dia
              </div>
            )}
          </motion.aside>
        </section>
      </main>

      <style>{`
        .wk-calendar-header { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; }
        .wk-calendar-eyebrow { display:flex; align-items:center; gap:7px; font-size:.68rem; font-weight:800; letter-spacing:.14em; }
        .wk-today-button { display:flex; align-items:center; gap:8px; border-radius:13px; padding:11px 15px; font:700 .8rem var(--body); cursor:pointer; box-shadow:0 6px 18px rgba(23,36,26,.05); transition:box-shadow .2s,border-color .2s; }
        .wk-today-button:hover { box-shadow:0 10px 24px rgba(23,36,26,.1); border-color:rgba(255,122,0,.4)!important; }
        .wk-calendar-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin-bottom:16px; }
        .wk-calendar-stat { display:flex; align-items:flex-start; gap:12px; min-width:0; transition:transform .2s ease, box-shadow .2s ease; }
        .wk-calendar-stat:hover { transform:translateY(-3px); box-shadow:0 20px 44px rgba(28,38,27,.09)!important; }
        .wk-stat-icon { width:34px; height:34px; flex:0 0 34px; border-radius:11px; display:grid; place-items:center; }
        .wk-stat-value { font-family:var(--display); font-size:1.28rem; font-weight:700; letter-spacing:-.03em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .wk-stat-caption { font-size:.68rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .wk-calendar-layout { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(310px,.85fr); gap:16px; align-items:stretch; }
        .wk-month-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:22px; }
        .wk-month-controls { display:flex; gap:8px; }
        .wk-month-controls button { display:grid; place-items:center; width:38px; height:38px; border-radius:12px; cursor:pointer; transition:background .2s,border-color .2s; }
        .wk-month-controls button:hover { border-color:rgba(255,122,0,.4)!important; background:rgba(255,122,0,.08)!important; }
        .wk-calendar-grid { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:6px; }
        .wk-day-label { text-align:center; font-size:.68rem; font-weight:800; padding:5px 0 10px; }
        .wk-calendar-day { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; aspect-ratio:1; min-height:40px; border:0; border-radius:15px; font:700 .82rem var(--body); cursor:pointer; transition:background .18s,color .18s,box-shadow .18s; }
        .wk-calendar-day:not(.is-selected):hover { background:rgba(255,122,0,.09)!important; }
        .wk-calendar-day.is-today:not(.is-selected) { outline:1px solid rgba(255,122,0,.32); outline-offset:-1px; }
        .wk-event-dots { position:absolute; bottom:7px; display:flex; align-items:center; gap:3px; }
        .wk-event-dots i,.wk-calendar-legend i { width:5px; height:5px; border-radius:50%; display:block; }
        .wk-event-dots .wk-personal-note-dot,.wk-calendar-legend .wk-note-legend { width:7px; height:7px; border-radius:2px; transform:rotate(45deg); }
        .wk-calendar-legend { display:flex; align-items:center; flex-wrap:wrap; gap:15px; margin-top:21px; padding-top:16px; font-size:.68rem; font-weight:600; }
        .wk-calendar-legend span { display:flex; align-items:center; gap:6px; }
        .wk-calendar-legend .wk-today-legend { width:8px; height:8px; background:rgba(255,122,0,.18); outline:1px solid #FF7A00; }
        .wk-month-total { margin-left:auto; }
        .wk-agenda-top { display:flex; align-items:center; justify-content:space-between; gap:12px; padding-bottom:18px; border-bottom:1px solid ${theme.cardBorder}; }
        .wk-agenda-count { min-width:32px; height:32px; padding:0 9px; display:grid; place-items:center; border-radius:11px; font-size:.83rem; font-weight:800; }
        .wk-agenda-list { padding-top:16px; }
        .wk-agenda-events,.wk-agenda-skeletons { display:flex; flex-direction:column; gap:11px; }
        .wk-event-card { border:1px solid; border-radius:16px; padding:15px; transition:transform .2s ease,border-color .2s ease; }
        .wk-event-card:hover { transform:translateY(-2px); border-color:rgba(255,122,0,.34)!important; }
        .wk-event-time { width:max-content; display:flex; align-items:center; gap:6px; padding:5px 8px; border:1px solid; border-radius:8px; font-size:.7rem; font-weight:800; }
        .wk-event-card h3 { font-family:var(--display); font-size:1rem; margin:11px 0 3px; }
        .wk-event-client { font-size:.75rem; margin:0 0 10px; }
        .wk-event-detail { display:flex; align-items:flex-start; gap:7px; font-size:.72rem; line-height:1.45; margin:7px 0 0; }
        .wk-event-detail svg { flex:0 0 13px; margin-top:1px; }
        .wk-event-price { color:#FF7A00; font-size:.9rem; font-weight:800; margin:12px 0 0; }
        .wk-agenda-empty { text-align:center; padding:35px 14px 28px; }
        .wk-empty-icon { width:48px; height:48px; display:grid; place-items:center; margin:0 auto; border-radius:16px; }
        .wk-retry-button { display:inline-flex; align-items:center; gap:7px; color:#FF7A00; background:transparent; border:0; font:800 .78rem var(--body); cursor:pointer; }
        .wk-agenda-footer { display:flex; align-items:center; gap:8px; border-top:1px solid; margin-top:17px; padding-top:15px; font-size:.7rem; font-weight:600; }
        .wk-personal-note { border-top:1px solid ${theme.cardBorder}; margin-top:17px; padding-top:16px; }
        .wk-note-heading { display:flex; align-items:center; justify-content:space-between; gap:10px; }
        .wk-note-action { display:flex; align-items:center; gap:6px; border:0; background:transparent; padding:7px 9px; border-radius:9px; font:800 .73rem var(--body); cursor:pointer; }
        .wk-note-action:hover { background:rgba(255,122,0,.09); }
        .wk-note-empty { font-size:.76rem; margin:11px 0 0; line-height:1.5; }
        .wk-note-display { display:flex; align-items:flex-start; gap:10px; margin-top:11px; border:1px solid; border-radius:13px; padding:12px; }
        .wk-note-display p { font-size:.8rem; line-height:1.55; white-space:pre-wrap; overflow-wrap:anywhere; margin:0; }
        .wk-note-color-mark { flex:0 0 9px; width:9px; height:9px; margin-top:5px; border-radius:3px; transform:rotate(45deg); }
        .wk-note-editor { margin-top:12px; }
        .wk-note-editor label { display:block; font-size:.75rem; font-weight:700; margin-bottom:7px; }
        .wk-note-editor textarea { width:100%; resize:vertical; border:1px solid; border-radius:12px; padding:11px 12px; font:400 .78rem/1.5 var(--body); outline:none; }
        .wk-note-editor textarea:focus { border-color:#FF7A00!important; box-shadow:0 0 0 3px rgba(255,122,0,.12); }
        .wk-note-color-label { font-size:.69rem; font-weight:600; margin:10px 0 7px; }
        .wk-note-colors { display:flex; align-items:center; gap:9px; }
        .wk-note-color { width:23px; height:23px; border:2px solid transparent; border-radius:50%; cursor:pointer; transition:transform .16s,box-shadow .16s; }
        .wk-note-color:hover { transform:scale(1.13); }
        .wk-note-color.is-active { box-shadow:0 0 0 2px ${theme.cardBg},0 0 0 4px currentColor; }
        .wk-note-form-actions { display:flex; align-items:center; gap:7px; margin-top:13px; }
        .wk-note-form-actions button,.wk-note-confirm button { display:inline-flex; align-items:center; justify-content:center; gap:5px; border:0; border-radius:9px; padding:8px 10px; font:700 .7rem var(--body); cursor:pointer; }
        .wk-note-delete { color:#D9534F; background:rgba(217,83,79,.09); margin-right:auto; }
        .wk-note-cancel,.wk-note-cancel-delete { color:${theme.textMuted}; background:${theme.bgAlt}; }
        .wk-note-save { color:#fff; background:#FF7A00; }
        .wk-note-save:disabled { opacity:.45; cursor:not-allowed; }
        .wk-note-confirm { display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-top:13px; font-size:.68rem; }
        .wk-note-confirm span { flex:1 1 100%; }
        .wk-note-delete-confirm { color:#fff; background:#D9534F; }
        .wk-note-character-count { text-align:right; font-size:.63rem; margin:6px 0 0; }
        .wk-note-error { color:#D9534F; font-size:.72rem; line-height:1.5; margin:10px 0 0; }
        .wk-agenda-skeleton { display:flex; flex-direction:column; gap:9px; border:1px solid; border-radius:16px; padding:15px; animation:wk-pulse 1.4s ease-in-out infinite; }
        .wk-agenda-skeleton i,.wk-agenda-skeleton span { height:9px; display:block; border-radius:8px; }
        .wk-agenda-skeleton i { width:38%; height:24px; border-radius:8px; }
        .wk-agenda-skeleton span:nth-child(2) { width:72%; }
        .wk-agenda-skeleton span:nth-child(3) { width:48%; }
        @keyframes wk-pulse { 50% { opacity:.48; } }
        @media (max-width: 900px) {
          .wk-calendar-layout { grid-template-columns:1fr; }
          .wk-calendar-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .wk-calendar-layout aside { min-height:0!important; }
        }
        @media (max-width: 560px) {
          .wk-calendar-page { padding:22px 14px 46px!important; }
          .wk-calendar-header { align-items:flex-start; flex-direction:column; }
          .wk-today-button { align-self:flex-start; }
          .wk-calendar-stats { gap:9px; }
          .wk-calendar-stat { padding:13px 11px!important; gap:8px; }
          .wk-stat-icon { width:29px; height:29px; flex-basis:29px; }
          .wk-stat-value { font-size:1.08rem; }
          .wk-stat-caption { font-size:.62rem; }
          .wk-calendar-grid { gap:3px; }
          .wk-calendar-day { min-height:35px; border-radius:11px; font-size:.75rem; }
          .wk-day-label { font-size:.62rem; }
          .wk-event-dots { bottom:5px; }
          .wk-month-total { margin-left:0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .wk-agenda-skeleton { animation:none; }
          .wk-calendar-stat,.wk-event-card,.wk-today-button,.wk-month-controls button { transition:none; }
        }
      `}</style>
    </DashboardLayout>
  );
}
