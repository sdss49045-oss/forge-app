import { useState, useEffect, useCallback } from 'react';
import { selfWorthQuotes, strengthQuotes, relationshipQuotes, clarityQuotes } from './data/quotes';
import { practices, exercises, sosContent } from './data/practices';
import type { Practice, Exercise } from './data/practices';

type Section = 'home' | 'wisdom' | 'practices' | 'exercises' | 'diary' | 'sos';
type WisdomCategory = 'selfworth' | 'strength' | 'relationships' | 'clarity';

interface DiaryEntry {
  id: string;
  date: string;
  answers: Record<string, string>;
  mood: number;
}

interface AppState {
  startDate: string;
  diaryEntries: DiaryEntry[];
  completedPractices: string[];
  completedExercises: string[];
  lastVisit: string;
  streak: number;
}

const getInitialState = (): AppState => {
  const saved = localStorage.getItem('forge-app-state');
  if (saved) return JSON.parse(saved);
  return {
    startDate: new Date().toISOString().split('T')[0],
    diaryEntries: [],
    completedPractices: [],
    completedExercises: [],
    lastVisit: new Date().toISOString().split('T')[0],
    streak: 1,
  };
};

const getDayCount = (startDate: string): number => {
  const start = new Date(startDate);
  const now = new Date();
  return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
};

const getDailyIndex = (arrayLength: number): number => {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  return seed % arrayLength;
};

const getRandomQuote = (quotes: string[]): string => {
  return quotes[Math.floor(Math.random() * quotes.length)];
};

const SkullIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12 2C6.48 2 2 6.48 2 12c0 3.07 1.39 5.81 3.57 7.63V22h2v-1.5h2V22h2v-1.5h2V22h2v-2.37C20.61 17.81 22 15.07 22 12c0-5.52-4.48-10-10-10zM8.5 14c-.83 0-1.5-.67-1.5-1.5S7.67 11 8.5 11s1.5.67 1.5 1.5S9.33 14 8.5 14zm7 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
  </svg>
);

const SwordIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M6.92 5H5l9 9 1-.94m4.96-6.37-.84-.84L19 6l-3-3 .15-.15a.49.49 0 0 1 .7 0l3.22 3.22a.49.49 0 0 1 .04.71L14.41 13H13l-1.42-1.41M5.71 18.29l.71-.71-2.83-2.83-.71.71a1 1 0 0 0 0 1.41l1.41 1.42a1 1 0 0 0 1.42 0z"/>
  </svg>
);

const FireIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12 23c-3.87 0-7-3.13-7-7 0-2.38 1.19-4.47 3-5.74C10.39 8.56 12 6.39 12 4c2.5 3.5 1 6-1 8 2 2 4 1 4 1-1 2-1.5 3-1.5 3h.5c2.21 0 4 1.79 4 4s-1.79 4-4 4h-2z"/>
  </svg>
);

const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 inline-block">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
  </svg>
);

export function App() {
  const [state, setState] = useState<AppState>(getInitialState);
  const [section, setSection] = useState<Section>('home');
  const [wisdomCategory, setWisdomCategory] = useState<WisdomCategory | null>(null);
  const [currentQuote, setCurrentQuote] = useState<string>('');
  const [selectedPractice, setSelectedPractice] = useState<Practice | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [diaryAnswers, setDiaryAnswers] = useState<Record<string, string>>({});
  const [diaryMood, setDiaryMood] = useState(5);
  const [showDiaryHistory, setShowDiaryHistory] = useState(false);
  const [sosMode, setSosMode] = useState<'main' | 'panic' | 'write' | 'thoughts'>('main');

  useEffect(() => {
    localStorage.setItem('forge-app-state', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (state.lastVisit !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      setState(prev => ({
        ...prev,
        lastVisit: today,
        streak: prev.lastVisit === yesterdayStr ? prev.streak + 1 : 1,
      }));
    }
  }, [state.lastVisit]);

  const dayCount = getDayCount(state.startDate);
  const dailyAffirmation = sosContent.affirmations[getDailyIndex(sosContent.affirmations.length)];

  const getQuotes = useCallback((cat: WisdomCategory): string[] => {
    switch (cat) {
      case 'selfworth': return selfWorthQuotes;
      case 'strength': return strengthQuotes;
      case 'relationships': return relationshipQuotes;
      case 'clarity': return clarityQuotes;
    }
  }, []);

  const nextQuote = useCallback((cat: WisdomCategory) => {
    setCurrentQuote(getRandomQuote(getQuotes(cat)));
  }, [getQuotes]);

  const openWisdomCategory = (cat: WisdomCategory) => {
    setWisdomCategory(cat);
    nextQuote(cat);
  };

  const saveDiary = () => {
    const entry: DiaryEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      answers: { ...diaryAnswers },
      mood: diaryMood,
    };
    setState(prev => ({
      ...prev,
      diaryEntries: [entry, ...prev.diaryEntries],
    }));
    setDiaryAnswers({});
    setDiaryMood(5);
    alert('⚔️ Запись сохранена, воин!');
  };

  const markPracticeComplete = (id: string) => {
    if (!state.completedPractices.includes(id)) {
      setState(prev => ({
        ...prev,
        completedPractices: [...prev.completedPractices, id],
      }));
    }
  };

  const renderNav = () => (
    <nav className="fixed bottom-0 left-0 right-0 bg-coal border-t border-smoke z-50">
      <div className="max-w-lg mx-auto flex justify-around py-2">
        {[
          { id: 'home' as Section, label: 'Дом', icon: '🏠' },
          { id: 'wisdom' as Section, label: 'Мудрость', icon: '📜' },
          { id: 'practices' as Section, label: 'Практики', icon: '🔥' },
          { id: 'exercises' as Section, label: 'Задания', icon: '⚔️' },
          { id: 'diary' as Section, label: 'Дневник', icon: '📖' },
          { id: 'sos' as Section, label: 'SOS', icon: '🆘' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => {
              setSection(item.id);
              setWisdomCategory(null);
              setSelectedPractice(null);
              setSelectedExercise(null);
              setSosMode('main');
            }}
            className={`flex flex-col items-center px-2 py-1 rounded-lg transition-all ${
              section === item.id ? 'text-fire scale-110' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-[10px] font-heading mt-0.5">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );

  const renderHome = () => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <div className="text-center mb-8">
        <h1 className="gothic-title text-5xl text-fire mb-2">FORGE</h1>
        <p className="text-gray-400 font-heading text-sm tracking-widest">КУЗНИЦА ВОИНА</p>
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="text-gray-600">☠️</span>
          <span className="text-gray-600 text-xs">• • •</span>
          <span className="text-gray-600">☠️</span>
        </div>
      </div>
      <div className="card-dark rounded-xl p-6 mb-6">
        <h2 className="font-heading text-2xl text-ember mb-2">⚔️ Дмитрий, воин!</h2>
        <p className="text-gray-300 text-sm leading-relaxed">
          День <span className="text-fire font-bold text-lg">{dayCount}</span> твоей трансформации.
          {state.streak > 1 && <span className="text-gold ml-2">🔥 {state.streak} дней подряд!</span>}
        </p>
      </div>
      <div className="card-dark rounded-xl p-6 mb-6 border-l-4 border-fire">
        <div className="flex items-center gap-2 mb-3">
          <FireIcon />
          <h3 className="font-heading text-lg text-gold">Аффирмация Дня</h3>
        </div>
        <p className="text-gray-200 text-lg italic leading-relaxed">«{dailyAffirmation}»</p>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card-dark rounded-xl p-4 text-center">
          <span className="text-3xl">🗡️</span>
          <p className="text-fire font-bold text-xl mt-1">{dayCount}</p>
          <p className="text-gray-500 text-xs font-heading">ДНЕЙ</p>
        </div>
        <div className="card-dark rounded-xl p-4 text-center">
          <span className="text-3xl">🔥</span>
          <p className="text-ember font-bold text-xl mt-1">{state.streak}</p>
          <p className="text-gray-500 text-xs font-heading">СЕРИЯ</p>
        </div>
        <div className="card-dark rounded-xl p-4 text-center">
          <span className="text-3xl">📖</span>
          <p className="text-gold font-bold text-xl mt-1">{state.diaryEntries.length}</p>
          <p className="text-gray-500 text-xs font-heading">ЗАПИСЕЙ</p>
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="font-heading text-lg text-gray-400 flex items-center gap-2"><SkullIcon /> Быстрые действия</h3>
        <button onClick={() => setSection('sos')} className="w-full bg-gradient-to-r from-red-900 to-red-700 rounded-xl p-4 text-left sos-pulse">
          <span className="text-xl">🆘</span>
          <span className="font-heading text-white ml-3 text-lg">ЭКСТРЕННАЯ ПОМОЩЬ</span>
          <p className="text-red-200 text-xs mt-1 ml-9">Паника, хочется написать, навязчивые мысли</p>
        </button>
        <button onClick={() => { setSection('wisdom'); openWisdomCategory('selfworth'); }} className="w-full card-dark rounded-xl p-4 text-left flex items-center gap-3">
          <span className="text-2xl">👑</span>
          <div>
            <span className="font-heading text-ember">Случайная мудрость</span>
            <p className="text-gray-500 text-xs">Получи заряд уверенности</p>
          </div>
        </button>
        <button onClick={() => setSection('diary')} className="w-full card-dark rounded-xl p-4 text-left flex items-center gap-3">
          <span className="text-2xl">✍️</span>
          <div>
            <span className="font-heading text-ember">Написать в дневник</span>
            <p className="text-gray-500 text-xs">Вечерняя рефлексия</p>
          </div>
        </button>
      </div>
      <div className="mt-8 text-center">
        <p className="text-gray-600 text-xs font-heading tracking-widest">☠️ THROUGH FIRE AND STEEL ☠️</p>
      </div>
    </div>
  );

  const renderWisdom = () => {
    if (wisdomCategory) return renderWisdomDetail(wisdomCategory);
    const categories: { id: WisdomCategory; title: string; subtitle: string; icon: string; count: number }[] = [
      { id: 'selfworth', title: 'Самоценность', subtitle: 'Ты достоин лучшего', icon: '👑', count: selfWorthQuotes.length },
      { id: 'strength', title: 'Сила', subtitle: 'Мужская энергия и мощь', icon: '⚔️', count: strengthQuotes.length },
      { id: 'relationships', title: 'Отношения', subtitle: 'Манипуляции и границы', icon: '🛡️', count: relationshipQuotes.length },
      { id: 'clarity', title: 'Ясность', subtitle: 'Цели и контроль мыслей', icon: '🧠', count: clarityQuotes.length },
    ];
    return (
      <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
        <h2 className="gothic-title text-4xl text-fire text-center mb-2">Мудрость</h2>
        <p className="text-gray-500 text-center text-sm mb-8 font-heading tracking-wider">СЛОВА, КОТОРЫЕ ЗАКАЛЯЮТ</p>
        <div className="space-y-4">
          {categories.map(cat => (
            <button key={cat.id} onClick={() => openWisdomCategory(cat.id)} className="w-full card-dark rounded-xl p-5 text-left flex items-center gap-4 transition-all hover:border-fire">
              <span className="text-4xl">{cat.icon}</span>
              <div className="flex-1">
                <h3 className="font-heading text-xl text-ember">{cat.title}</h3>
                <p className="text-gray-500 text-sm">{cat.subtitle}</p>
              </div>
              <div className="text-right">
                <span className="text-fire font-bold">{cat.count}</span>
                <p className="text-gray-600 text-xs">цитат</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderWisdomDetail = (cat: WisdomCategory) => {
    const titles: Record<WisdomCategory, string> = { selfworth: 'Самоценность', strength: 'Сила', relationships: 'Отношения', clarity: 'Ясность' };
    const icons: Record<WisdomCategory, string> = { selfworth: '👑', strength: '⚔️', relationships: '🛡️', clarity: '🧠' };
    return (
      <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
        <button onClick={() => setWisdomCategory(null)} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Назад</button>
        <div className="text-center mb-8">
          <span className="text-6xl">{icons[cat]}</span>
          <h2 className="gothic-title text-3xl text-fire mt-2">{titles[cat]}</h2>
        </div>
        <div className="card-dark rounded-xl p-8 mb-6 border-l-4 border-fire min-h-[200px] flex items-center justify-center">
          <p className="text-gray-200 text-xl italic leading-relaxed text-center">«{currentQuote}»</p>
        </div>
        <button onClick={() => nextQuote(cat)} className="w-full bg-gradient-to-r from-blood to-fire text-white font-heading text-lg py-4 rounded-xl hover:opacity-90 transition-all animate-pulse-glow">
          🔥 СЛЕДУЮЩАЯ МУДРОСТЬ
        </button>
        <p className="text-gray-600 text-xs text-center mt-4">Всего цитат: {getQuotes(cat).length}</p>
      </div>
    );
  };

  const renderPractices = () => {
    if (selectedPractice) return renderPracticeDetail(selectedPractice);
    const categories = [
      { key: 'meditation' as const, title: 'Медитации', icon: '🧘' },
      { key: 'breathing' as const, title: 'Дыхание', icon: '💨' },
      { key: 'ritual' as const, title: 'Ритуалы', icon: '📿' },
    ];
    return (
      <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
        <h2 className="gothic-title text-4xl text-fire text-center mb-2">Практики</h2>
        <p className="text-gray-500 text-center text-sm mb-8 font-heading tracking-wider">РИТУАЛЫ ВОИНА</p>
        {categories.map(cat => (
          <div key={cat.key} className="mb-6">
            <h3 className="font-heading text-lg text-gold flex items-center gap-2 mb-3"><span>{cat.icon}</span> {cat.title}</h3>
            <div className="space-y-3">
              {practices.filter(p => p.category === cat.key).map(practice => (
                <button key={practice.id} onClick={() => setSelectedPractice(practice)} className="w-full card-dark rounded-xl p-4 text-left flex items-center gap-3 transition-all">
                  <span className="text-3xl">{practice.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-heading text-ember">{practice.title}</h4>
                    <p className="text-gray-500 text-xs mt-0.5">{practice.duration}</p>
                  </div>
                  {state.completedPractices.includes(practice.id) && <span className="text-green-500 text-sm">✓</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderPracticeDetail = (practice: Practice) => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <button onClick={() => setSelectedPractice(null)} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Назад</button>
      <div className="text-center mb-6">
        <span className="text-6xl">{practice.icon}</span>
        <h2 className="font-heading text-2xl text-fire mt-3">{practice.title}</h2>
        <p className="text-gray-500 text-sm mt-1">{practice.duration}</p>
      </div>
      <div className="card-dark rounded-xl p-5 mb-6 border-l-4 border-ember">
        <p className="text-gray-300 leading-relaxed">{practice.description}</p>
      </div>
      <div className="space-y-3 mb-8">
        {practice.steps.map((step, i) => (
          <div key={i} className="card-dark rounded-xl p-4 flex gap-3">
            <span className="text-fire font-bold font-heading text-lg min-w-[30px]">{i + 1}</span>
            <p className="text-gray-300 text-sm leading-relaxed">{step}</p>
          </div>
        ))}
      </div>
      <button onClick={() => markPracticeComplete(practice.id)} className={`w-full font-heading text-lg py-4 rounded-xl transition-all ${state.completedPractices.includes(practice.id) ? 'bg-green-900 text-green-200 border border-green-700' : 'bg-gradient-to-r from-blood to-fire text-white hover:opacity-90'}`}>
        {state.completedPractices.includes(practice.id) ? '✓ ВЫПОЛНЕНО' : '⚔️ ОТМЕТИТЬ КАК ВЫПОЛНЕННОЕ'}
      </button>
    </div>
  );

  const renderExercises = () => {
    if (selectedExercise) return renderExerciseDetail(selectedExercise);
    const categories = [
      { key: 'manipulation-map' as const, title: 'Карта Манипуляций', icon: '🗺️' },
      { key: 'boundaries' as const, title: 'Работа с Границами', icon: '🧱' },
      { key: 'cognitive' as const, title: 'Когнитивная Броня', icon: '🧠' },
    ];
    return (
      <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
        <h2 className="gothic-title text-4xl text-fire text-center mb-2">Упражнения</h2>
        <p className="text-gray-500 text-center text-sm mb-8 font-heading tracking-wider">ТРЕНИРОВКА РАЗУМА</p>
        {categories.map(cat => (
          <div key={cat.key} className="mb-6">
            <h3 className="font-heading text-lg text-gold flex items-center gap-2 mb-3"><span>{cat.icon}</span> {cat.title}</h3>
            <div className="space-y-3">
              {exercises.filter(e => e.category === cat.key).map(exercise => (
                <button key={exercise.id} onClick={() => { setSelectedExercise(exercise); setExerciseAnswers({}); }} className="w-full card-dark rounded-xl p-4 text-left flex items-center gap-3 transition-all">
                  <span className="text-3xl">{exercise.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-heading text-ember">{exercise.title}</h4>
                    <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{exercise.description}</p>
                  </div>
                  {state.completedExercises.includes(exercise.id) && <span className="text-green-500 text-sm">✓</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderExerciseDetail = (exercise: Exercise) => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <button onClick={() => setSelectedExercise(null)} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Назад</button>
      <div className="text-center mb-6">
        <span className="text-6xl">{exercise.icon}</span>
        <h2 className="font-heading text-2xl text-fire mt-3">{exercise.title}</h2>
      </div>
      <div className="card-dark rounded-xl p-5 mb-6 border-l-4 border-ember">
        <p className="text-gray-300 leading-relaxed mb-3">{exercise.description}</p>
        <p className="text-gold text-sm italic">{exercise.instruction}</p>
      </div>
      <div className="space-y-4 mb-8">
        {exercise.questions.map((q, i) => (
          <div key={i} className="card-dark rounded-xl p-4">
            <p className="text-gray-300 text-sm leading-relaxed mb-3"><span className="text-fire font-bold">{i + 1}.</span> {q}</p>
            <textarea value={exerciseAnswers[`q${i}`] || ''} onChange={(e) => setExerciseAnswers(prev => ({ ...prev, [`q${i}`]: e.target.value }))} placeholder="Твой ответ, воин..." className="w-full bg-coal border border-smoke rounded-lg p-3 text-gray-300 text-sm resize-none focus:border-fire focus:outline-none" rows={3} />
          </div>
        ))}
      </div>
      <button onClick={() => { if (!state.completedExercises.includes(exercise.id)) { setState(prev => ({ ...prev, completedExercises: [...prev.completedExercises, exercise.id] })); } alert('⚔️ Упражнение завершено!'); }} className="w-full bg-gradient-to-r from-blood to-fire text-white font-heading text-lg py-4 rounded-xl hover:opacity-90 transition-all">
        ⚔️ ЗАВЕРШИТЬ УПРАЖНЕНИЕ
      </button>
    </div>
  );

  const renderDiary = () => {
    if (showDiaryHistory) return renderDiaryHistory();
    return (
      <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
        <h2 className="gothic-title text-4xl text-fire text-center mb-2">Дневник</h2>
        <p className="text-gray-500 text-center text-sm mb-6 font-heading tracking-wider">ЛЕТОПИСЬ ВОИНА</p>
        <div className="flex gap-2 mb-6">
          <button onClick={() => setShowDiaryHistory(false)} className="flex-1 bg-gradient-to-r from-blood to-fire text-white font-heading py-2 rounded-lg">✍️ Новая запись</button>
          <button onClick={() => setShowDiaryHistory(true)} className="flex-1 card-dark font-heading py-2 rounded-lg text-gray-400 hover:text-ember">📚 История ({state.diaryEntries.length})</button>
        </div>
        <div className="card-dark rounded-xl p-5 mb-4">
          <h3 className="font-heading text-ember mb-3">Настроение (1-10)</h3>
          <div className="flex items-center gap-3">
            <input type="range" min="1" max="10" value={diaryMood} onChange={(e) => setDiaryMood(Number(e.target.value))} className="flex-1 accent-fire" />
            <span className="text-fire font-bold text-2xl w-8">{diaryMood}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-600 mt-1"><span>💀 Дно</span><span>👑 Король</span></div>
        </div>
        <div className="space-y-4 mb-6">
          {sosContent.diaryQuestions.map((q, i) => (
            <div key={i} className="card-dark rounded-xl p-4">
              <p className="text-gray-300 text-sm mb-2"><span className="text-fire">{i + 1}.</span> {q}</p>
              <textarea value={diaryAnswers[`q${i}`] || ''} onChange={(e) => setDiaryAnswers(prev => ({ ...prev, [`q${i}`]: e.target.value }))} placeholder="Пиши честно..." className="w-full bg-coal border border-smoke rounded-lg p-3 text-gray-300 text-sm resize-none focus:border-fire focus:outline-none" rows={2} />
            </div>
          ))}
        </div>
        <button onClick={saveDiary} className="w-full bg-gradient-to-r from-blood to-fire text-white font-heading text-lg py-4 rounded-xl hover:opacity-90 transition-all">📜 СОХРАНИТЬ ЗАПИСЬ</button>
      </div>
    );
  };

  const renderDiaryHistory = () => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <button onClick={() => setShowDiaryHistory(false)} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Новая запись</button>
      <h2 className="font-heading text-2xl text-fire mb-6">📚 История записей</h2>
      {state.diaryEntries.length === 0 ? (
        <div className="card-dark rounded-xl p-8 text-center">
          <span className="text-4xl">📖</span>
          <p className="text-gray-500 mt-3">Пока нет записей. Начни свою летопись, воин.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {state.diaryEntries.map(entry => (
            <div key={entry.id} className="card-dark rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-400 text-sm">{new Date(entry.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="text-fire font-bold">Настроение: {entry.mood}/10</span>
              </div>
              {Object.entries(entry.answers).map(([key, val]) => {
                const idx = parseInt(key.replace('q', ''));
                return val ? (<div key={key} className="mb-2"><p className="text-gray-500 text-xs">{sosContent.diaryQuestions[idx]}</p><p className="text-gray-300 text-sm">{val}</p></div>) : null;
              })}
              <button onClick={() => { if (confirm('Удалить?')) setState(prev => ({ ...prev, diaryEntries: prev.diaryEntries.filter(e => e.id !== entry.id) })); }} className="text-red-800 text-xs mt-2 hover:text-red-500">🗑️ Удалить</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSOS = () => {
    if (sosMode === 'panic') return renderSOSPanic();
    if (sosMode === 'write') return renderSOSWrite();
    if (sosMode === 'thoughts') return renderSOSThoughts();
    return (
      <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
        <div className="text-center mb-8">
          <h2 className="gothic-title text-5xl text-red-600 mb-2 animate-flicker">SOS</h2>
          <p className="text-red-400 font-heading text-sm tracking-widest">ЭКСТРЕННАЯ ПОМОЩЬ ВОИНУ</p>
        </div>
        <div className="space-y-4">
          <button onClick={() => setSosMode('panic')} className="w-full bg-gradient-to-r from-red-900 to-red-700 rounded-xl p-6 text-left sos-pulse">
            <div className="flex items-center gap-3"><span className="text-4xl">🚨</span><div><h3 className="font-heading text-xl text-white">ПАНИКА</h3><p className="text-red-200 text-sm">Тревога, страх, потеря контроля</p></div></div>
          </button>
          <button onClick={() => setSosMode('write')} className="w-full bg-gradient-to-r from-orange-900 to-orange-700 rounded-xl p-6 text-left">
            <div className="flex items-center gap-3"><span className="text-4xl">📱</span><div><h3 className="font-heading text-xl text-white">ХОЧУ ЕЙ НАПИСАТЬ</h3><p className="text-orange-200 text-sm">Тянет к токсичному контакту</p></div></div>
          </button>
          <button onClick={() => setSosMode('thoughts')} className="w-full bg-gradient-to-r from-purple-900 to-purple-700 rounded-xl p-6 text-left">
            <div className="flex items-center gap-3"><span className="text-4xl">🌀</span><div><h3 className="font-heading text-xl text-white">НАВЯЗЧИВЫЕ МЫСЛИ</h3><p className="text-purple-200 text-sm">Мысли крутятся по кругу</p></div></div>
          </button>
        </div>
        <div className="mt-8 card-dark rounded-xl p-6 text-center">
          <h3 className="font-heading text-lg text-gold mb-4">⚡ Быстрое дыхание</h3>
          <div className="w-32 h-32 mx-auto rounded-full border-4 border-fire flex items-center justify-center breathe-circle">
            <span className="text-fire font-heading text-lg">ДЫШИ</span>
          </div>
          <p className="text-gray-500 text-sm mt-4">Вдох 4 сек → Задержка 7 сек → Выдох 8 сек</p>
        </div>
      </div>
    );
  };

  const renderSOSPanic = () => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <button onClick={() => setSosMode('main')} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Назад</button>
      <div className="text-center mb-8">
        <h2 className="font-heading text-3xl text-red-500 animate-flicker">🚨 ПРОТОКОЛ ПАНИКИ</h2>
        <p className="text-red-300 text-sm mt-2">Следуй шагам. По порядку.</p>
      </div>
      <div className="space-y-4">
        {sosContent.panicSteps.map(step => (
          <div key={step.step} className="card-dark rounded-xl p-5 border-l-4 border-red-700">
            <div className="flex items-start gap-4">
              <div className="text-center"><span className="text-3xl">{step.icon}</span><p className="text-red-500 font-bold font-heading text-sm mt-1">ШАГ {step.step}</p></div>
              <div><h3 className="font-heading text-xl text-ember mb-1">{step.title}</h3><p className="text-gray-300 text-sm leading-relaxed">{step.text}</p></div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 card-dark rounded-xl p-6 text-center border border-red-900">
        <p className="text-gray-400 text-sm">☠️ Паника — ложная тревога. Ты в безопасности. Это пройдёт. ☠️</p>
      </div>
    </div>
  );

  const renderSOSWrite = () => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <button onClick={() => setSosMode('main')} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Назад</button>
      <div className="text-center mb-8">
        <h2 className="font-heading text-3xl text-orange-500">📱 НЕ ПИШИ ЕЙ</h2>
        <p className="text-orange-300 text-sm mt-2">Прочитай всё. Медленно.</p>
      </div>
      <div className="space-y-3">
        {sosContent.wantToWrite.map((text, i) => (
          <div key={i} className="card-dark rounded-xl p-4 border-l-4 border-orange-700">
            <p className="text-gray-300 text-sm leading-relaxed flex gap-2"><span className="text-orange-500 font-bold">⚡</span>{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 card-dark rounded-xl p-6 text-center border border-orange-900">
        <span className="flex items-center justify-center gap-2"><SwordIcon /><ShieldIcon /></span>
        <p className="text-orange-300 font-heading text-lg mt-2">ТАЙМЕР: Подожди 30 минут</p>
        <p className="text-gray-500 text-sm mt-2">Если через 30 минут всё ещё хочешь — перечитай снова.</p>
      </div>
    </div>
  );

  const renderSOSThoughts = () => (
    <div className="px-4 pt-6 pb-24 max-w-lg mx-auto">
      <button onClick={() => setSosMode('main')} className="text-gray-500 hover:text-fire mb-4 font-heading text-sm flex items-center gap-1">← Назад</button>
      <div className="text-center mb-8">
        <h2 className="font-heading text-3xl text-purple-400">🌀 НАВЯЗЧИВЫЕ МЫСЛИ</h2>
        <p className="text-purple-300 text-sm mt-2">Мысль — это не ты. Ты — наблюдатель.</p>
      </div>
      <div className="space-y-3">
        {sosContent.intrusiveThoughts.map((text, i) => (
          <div key={i} className="card-dark rounded-xl p-4 border-l-4 border-purple-700">
            <p className="text-gray-300 text-sm leading-relaxed flex gap-2"><span className="text-purple-400 font-bold">🔮</span>{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 card-dark rounded-xl p-6 text-center">
        <h3 className="font-heading text-lg text-gold mb-4">Техника «Поезд»</h3>
        <p className="text-gray-400 text-sm leading-relaxed">Представь мысли как поезда на станции. Они приходят и уходят. Ты стоишь на платформе. Не нужно садиться в каждый. Наблюдай и отпусти.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-coal text-gray-200 font-body">
      <div className="fixed inset-0 opacity-5 pointer-events-none" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
      }} />
      <div className="relative z-10">
        {section === 'home' && renderHome()}
        {section === 'wisdom' && renderWisdom()}
        {section === 'practices' && renderPractices()}
        {section === 'exercises' && renderExercises()}
        {section === 'diary' && renderDiary()}
        {section === 'sos' && renderSOS()}
      </div>
      {renderNav()}
    </div>
  );
}
