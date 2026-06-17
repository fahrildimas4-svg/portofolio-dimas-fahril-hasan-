import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  User,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  MessageSquare,
  Volume2,
  VolumeX,
  Compass,
  Award,
  Calendar,
  Send,
  FileCode,
  ArrowRight,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { 
  playTypewriterClick, 
  playHeavyButtonThud, 
  playCashRegister, 
  playFloppyDiskInsert, 
  playPaperRipper 
} from './utils/audio';

// Custom Type for Dimas's Skill Categorization
type FocusModeType = 'IT' | 'TILAWAH' | 'FUTSAL';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  time: string;
}

export default function App() {
  // Sound controls
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('dimas_sound');
      return saved !== 'false';
    } catch {
      return true;
    }
  });

  // Sound triggers
  const triggerSound = (soundFn: () => void) => {
    if (soundEnabled) {
      soundFn();
    }
  };

  useEffect(() => {
    localStorage.setItem('dimas_sound', String(soundEnabled));
  }, [soundEnabled]);

  // Active Portfolio Tab/Focus selector
  const [activeTab, setActiveTab] = useState<'profil' | 'pendidikan' | 'kemampuan' | 'asisten'>('profil');
  const [currentSkillFocus, setCurrentSkillFocus] = useState<FocusModeType>('IT');

  // AI Chat states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    // Initial friendly greetings from AI
    return [
      {
        role: 'assistant',
        content: `Selamat datang di Telegraf Portofolio Resmi Dimas Fahril Hasan. 📠 Saya adalah Asisten AI yang dirancang siap menyampaikan informasi, pencapaian, dan riwayat hidup Dimas.\n\nSilakan ajukan pertanyaan apa pun seperti: "Apa saja kemampuan IT Dimas?" atau "Bagaimana cara menghubungi Dimas?".`,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleFocusChange = (mode: FocusModeType) => {
    setCurrentSkillFocus(mode);
    if (mode === 'IT') {
      triggerSound(playCashRegister);
    } else if (mode === 'TILAWAH') {
      triggerSound(playFloppyDiskInsert);
    } else {
      triggerSound(playPaperRipper);
    }
  };

  // Needle Gauge angle based on selected interactive focus mode
  const needleAngle = useMemo(() => {
    if (currentSkillFocus === 'IT') return 45; // 85% skill rate
    if (currentSkillFocus === 'TILAWAH') return 15; // 75% rate
    return -15; // 65% rate
  }, [currentSkillFocus]);

  const focusDetails = useMemo(() => {
    switch (currentSkillFocus) {
      case 'IT':
        return {
          title: "Sistem Informasi & Teknologi",
          percentage: 85,
          color: "#4E6E58",
          description: "Sedang giat mengasah kompetensi rekayasa perangkat lunak dan keilmuan teknologi informasi di program sarjana.",
          achievements: [
            "Memahami Arsitektur Informasi dan Manajemen Basis Data.",
            "Mempelajari UI/UX Modern dengan kerangka kerja React dan Tailwind CSS.",
            "Terus bereksperimen dengan integrasi Server-Side & model kecerdasan buatan (AI).",
            "Fokus pada efisiensi logika sistem informasi manajemen korporasi."
          ]
        };
      case 'TILAWAH':
        return {
          title: "Seni Tilawah Al-Qur'an (Qari')",
          percentage: 75,
          color: "#A63D40",
          description: "Memiliki minat murni ilmiah dan seni keagamaan melantunkan ayat suci Al-Qur'an secara fasih dan khidmat.",
          achievements: [
            "Mempelajari kaidah Ilmu Tajwid dan hukum makhraj karakter hijaiyah.",
            "Mampu mengatur intonasi dan desah suara merdu dalam khotbah keagamaan.",
            "Berpartisipasi aktif dalam pengajian majelis taklim dan acara madrasah.",
            "Membina kepribadian yang tenang, santun, religius, serta berdisiplin tinggi."
          ]
        };
      case 'FUTSAL':
        return {
          title: "Kegiatan Olahraga Futsal",
          percentage: 70,
          color: "#886A40",
          description: "Mengembangkan ketahanan fisik prima, kebugaran jasmani, jiwa sportivitas tinggi, serta kolaborasi solid dalam tim.",
          achievements: [
            "Berlatih teknik dribbling, koordinasi passing cepat, dan akurasi tendangan.",
            "Aktif bermain di turnamen lokal persahabatan antar pelajar dan mahasiswa.",
            "Memupuk kerja sama taktis serta respek mutlak terhadap kawan dan lawan.",
            "Konsisten menjaga kebugaran tubuh harian untuk produktivitas belajar."
          ]
        };
    }
  }, [currentSkillFocus]);

  // AI Chat Submit Form Handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isSending) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatError(null);
    triggerSound(() => playTypewriterClick(1.05));

    const timestamp = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    // Append user message
    const updatedMessages = [
      ...chatMessages,
      { role: 'user', content: userMsg, time: timestamp }
    ] as ChatMessage[];
    
    setChatMessages(updatedMessages);
    setIsSending(true);

    try {
      const response = await fetch('/api/ask-dimas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMsg,
          chatHistory: updatedMessages.slice(-8) // Send recent contextual turns
        })
      });

      if (!response.ok) {
        throw new Error("Gangguan telegraf transmisi ke peladen.");
      }

      const data = await response.json();
      
      // Append assistant message
      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || "Maaf, saya tidak dapat merumuskan balasan saat ini.",
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      triggerSound(playCashRegister);

    } catch (err: any) {
      console.error(err);
      setChatError("Koneksi gagal. Silakan coba kirim ulang kawat Anda.");
      triggerSound(playHeavyButtonThud);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#D9D2C3] font-sans antialiased text-[#2C2924] p-4 sm:p-6 md:p-8 flex items-center justify-center relative selection:bg-[#4E6E58] selection:text-white">
      
      {/* Background Vintage Aesthetic Grid overlay */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,#dcd5c6_25%,transparent_25%),linear-gradient(-45deg,#dcd5c6_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#dcd5c6_75%),linear-gradient(-45deg,transparent_75%,#dcd5c6_75%)] bg-[size:30px_30px] pointer-events-none z-0"></div>

      {/* Primary Skeuomorphic Chassis (Metallic bevel outer box) */}
      <div className="w-full max-w-7xl bg-[#ECE6D8] border-2 border-[#BDB5A1] rounded-[24px] shadow-[6px_6px_12px_rgba(0,0,0,0.15),-4px_-4px_10px_rgba(255,255,255,0.7)] p-4 sm:p-5 md:p-6 z-10 flex flex-col gap-6">
        
        {/* TOP BEZEL PANEL - Branding, Title, Sound Control */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#F2EDE1] rounded-2xl border border-black/10 p-4 shadow-[inset_1px_1px_3px_rgba(255,255,255,0.5)]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#4E6E58] text-white flex items-center justify-center border-b-4 border-emerald-950 shadow-md">
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black uppercase tracking-tighter text-[#4A4335] leading-none">DIMAS FAHRIL HASAN</h1>
                <span className="text-[9px] bg-amber-800 text-amber-50 uppercase px-1.5 py-0.5 rounded font-mono font-bold tracking-widest leading-none">
                  SI-S1
                </span>
              </div>
              <p className="text-[10px] font-bold text-[#8C816D] tracking-widest uppercase mt-1">
                Portofolio Interaktif Mahasiswa Sistem Informasi • Bali
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Audio Toggle control */}
            <button
              id="mutesound-toggle-btn"
              onClick={() => {
                const updated = !soundEnabled;
                setSoundEnabled(updated);
                if (updated) {
                  setTimeout(() => playTypewriterClick(1), 50);
                }
              }}
              className={`p-2.5 rounded-xl border border-black/10 flex items-center justify-center transition-all ${soundEnabled ? 'bg-[#4E6E58] text-white shadow-inner' : 'bg-stone-200 text-stone-600 shadow-sm'}`}
              title={soundEnabled ? "Matikan Efek Suara Mekanik" : "Aktifkan Efek Suara Klik Retro"}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {/* Menu navigator tabs resembling heavy slide switches */}
            <div className="flex gap-1 bg-[#e4dac6] p-1 rounded-xl border border-[#b8ae9d] shadow-inner flex-1 md:flex-none">
              <button
                id="tab-btn-profil"
                onClick={() => {
                  triggerSound(() => playTypewriterClick(0.95));
                  setActiveTab('profil');
                }}
                className={`flex-1 md:flex-none px-3 py-2 font-mono font-bold text-xs uppercase rounded-lg transition-all ${
                  activeTab === 'profil' 
                    ? 'bg-[#FDFBF7] text-[#2C2924] shadow-[0_2px_4px_rgba(0,0,0,0.15)] border-b-2 border-black/15'
                    : 'text-[#6D6556] hover:bg-[#eae0cd]/50'
                }`}
              >
                👤 Biodata
              </button>
              <button
                id="tab-btn-pendidikan"
                onClick={() => {
                  triggerSound(() => playTypewriterClick(1.0));
                  setActiveTab('pendidikan');
                }}
                className={`flex-1 md:flex-none px-3 py-2 font-mono font-bold text-xs uppercase rounded-lg transition-all ${
                  activeTab === 'pendidikan' 
                    ? 'bg-[#FDFBF7] text-[#2C2924] shadow-[0_2px_4px_rgba(0,0,0,0.15)] border-b-2 border-black/15'
                    : 'text-[#6D6556] hover:bg-[#eae0cd]/50'
                }`}
              >
                🎓 Pendidikan
              </button>
              <button
                id="tab-btn-kemampuan"
                onClick={() => {
                  triggerSound(() => playTypewriterClick(1.05));
                  setActiveTab('kemampuan');
                }}
                className={`flex-1 md:flex-none px-3 py-2 font-mono font-bold text-xs uppercase rounded-lg transition-all ${
                  activeTab === 'kemampuan' 
                    ? 'bg-[#FDFBF7] text-[#2C2924] shadow-[0_2px_4px_rgba(0,0,0,0.15)] border-b-2 border-black/15'
                    : 'text-[#6D6556] hover:bg-[#eae0cd]/50'
                }`}
              >
                🎯 Keahlian
              </button>
              <button
                id="tab-btn-asisten"
                onClick={() => {
                  triggerSound(() => playTypewriterClick(1.1));
                  setActiveTab('asisten');
                }}
                className={`flex-1 md:flex-none px-3 py-2 font-mono font-bold text-xs uppercase rounded-lg transition-all ${
                  activeTab === 'asisten' 
                    ? 'bg-[#FDFBF7] text-[#2C2924] shadow-[0_2px_4px_rgba(0,0,0,0.15)] border-b-2 border-black/15'
                    : 'text-[#6D6556] hover:bg-[#eae0cd]/50'
                }`}
              >
                📠 Asisten AI
              </button>
            </div>
          </div>
        </div>

        {/* MAIN BODY LAYOUT GRID */}
        <div className="grid grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT COLUMN: Physical Dial Gauge & Interactive Control Plate */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">

            {/* 1. THE RETRO BRASS GAUGE PANEL */}
            <div className="bg-[#2d1e18] p-5 rounded-2xl border-4 border-[#120a06] shadow-[inset_0_4px_6px_rgba(0,0,0,0.8),_0_10px_20px_rgba(0,0,0,0.5)] flex flex-col items-center">
              
              {/* Outer Golden Brass Bezel Ring */}
              <div className="relative w-52 h-52 rounded-full bg-[#1c110a] border-8 border-amber-800/80 shadow-[0_4px_10px_rgba(0,0,0,0.9),_inset_0_2px_6px_rgba(255,255,255,0.2)] flex items-center justify-center overflow-hidden">
                
                {/* Weathered Dial Face */}
                <div className="absolute w-44 h-44 rounded-full bg-[#e8e0cc] border-[4px] border-[#2c1f17] shadow-inner flex flex-col items-center justify-center p-2 select-none">
                  
                  {/* Subtle paper grain texture */}
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900 via-transparent to-transparent pointer-events-none"></div>

                  {/* SVG Gauge markings */}
                  <svg className="absolute w-full h-full -rotate-180" viewBox="0 0 100 100">
                    {/* Circle rails */}
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="5"
                      strokeDasharray="119.38"
                      className="opacity-20"
                    />
                    {/* Progress arc representing active progress rate of currently chosen focus highlight */}
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke={focusDetails.color}
                      strokeWidth="5"
                      strokeDasharray="119.38"
                      strokeDashoffset={119.38 - (focusDetails.percentage / 100) * 119.38}
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>

                  {/* Meter labels */}
                  <div className="absolute top-[32px] text-[8px] font-mono text-[#4a3b32] font-black uppercase tracking-widest">
                    KOMPETENSI %
                  </div>

                  {/* Numerical large text readout */}
                  <div className="absolute top-[44px] text-xl font-mono text-[#2C2924] font-black tracking-tight flex items-baseline">
                    <span>{focusDetails.percentage}</span>
                    <span className="text-xs">%</span>
                  </div>

                  <div className="absolute bottom-[36px] text-[9px] font-mono text-stone-500 font-extrabold uppercase tracking-wider text-center w-28 truncate">
                    {focusDetails.title}
                  </div>

                  {/* Moving Copper Needle */}
                  <div 
                    className="absolute bottom-[44px] w-1 h-20 origin-bottom transition-transform duration-700 ease-out flex flex-col items-center"
                    style={{ 
                      transform: `rotate(${needleAngle}deg)`,
                      transformOrigin: '50% 100%' 
                    }}
                  >
                    {/* Rust red pointer */}
                    <div className="w-0.5 h-14 bg-red-700 rounded-t-full shadow-[0_2px_4px_rgba(0,0,0,0.3)]"></div>
                    {/* Tail counterweight */}
                    <div className="w-1 h-6 bg-stone-800 rounded-b-full"></div>
                  </div>

                  {/* Solid brass copper center cap */}
                  <div className="absolute bottom-[35px] w-6 h-6 rounded-full bg-amber-700 border-2 border-stone-800 flex items-center justify-center shadow-md">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-stone-800"></div>
                  </div>

                </div>
              </div>

              {/* Knob selectors for mode below */}
              <div className="mt-4 w-full bg-[#1d120c] py-2.5 px-3 rounded-xl border border-amber-950 flex flex-col items-center">
                <span className="text-[8px] font-mono font-bold text-[#8f6828] uppercase tracking-widest leading-none mb-2">
                  SELEKTOR MODE KOMPETENSI
                </span>
                
                <div className="grid grid-cols-3 gap-1.5 w-full">
                  {(['IT', 'TILAWAH', 'FUTSAL'] as FocusModeType[]).map((mode) => {
                    const isSelected = currentSkillFocus === mode;
                    return (
                      <button
                        key={mode}
                        onClick={() => handleFocusChange(mode)}
                        className={`py-1.5 px-1 rounded-md text-[10px] font-mono font-black transition-all flex flex-col items-center justify-center gap-1 border ${
                          isSelected
                            ? 'bg-[#4E6E58] text-white border-emerald-950 shadow-inner'
                            : 'bg-stone-800/80 text-stone-400 border-stone-900/60 hover:text-stone-250 hover:bg-stone-800'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-400 border border-white animate-pulse' : 'bg-transparent'}`} />
                        <span>{mode}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. THE CHASSIS TELEGRAPH STATION PANEL (Contact, Identity Card) */}
            <div className="bg-[#F2EDE1] rounded-2xl border border-black/10 p-5 shadow-sm space-y-4">
              <div className="border-b border-stone-400/20 pb-2 flex justify-between items-center">
                <h4 className="text-xs font-black uppercase text-amber-900 tracking-wider">
                  🛎️ HUBUNGI / TRANSMISI LANGSUNG
                </h4>
                <span className="text-[8px] text-stone-500 font-mono">YEHSUMBUL, BALI</span>
              </div>

              {/* Physical Contact quick slots */}
              <div className="grid grid-cols-1 gap-2">
                {/* No Telepon / WA */}
                <a
                  href="https://wa.me/62881037462348"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => triggerSound(playFloppyDiskInsert)}
                  className="bg-[#FDFBF7] p-3 rounded-lg border border-black/10 shadow-xs hover:shadow-sm hover:translate-x-1 hover:border-[#4E6E58] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#4E6E58] flex items-center justify-center border">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[9px] font-mono text-stone-400 leading-none">TELEPON & WHATSAPP</p>
                      <p className="text-xs font-bold font-mono text-stone-800 mt-0.5">0881037462348</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-700 transition-colors" />
                </a>

                {/* Email address */}
                <a
                  href="mailto:fahrildimas4@gmail.com"
                  onClick={() => triggerSound(playFloppyDiskInsert)}
                  className="bg-[#FDFBF7] p-3 rounded-lg border border-black/10 shadow-xs hover:shadow-sm hover:translate-x-1 hover:border-[#A63D40] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-50 text-[#A63D40] flex items-center justify-center border">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[9px] font-mono text-stone-400 leading-none">EMAIL RESMI</p>
                      <p className="text-xs font-bold font-mono text-stone-800 mt-0.5 truncate max-w-[170px] sm:max-w-xs">
                        fahrildimas4@gmail.com
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-red-700 transition-colors" />
                </a>

                {/* Map location */}
                <div className="bg-[#FDFBF7] p-3 rounded-lg border border-black/10 shadow-xs flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-[#886A40] flex items-center justify-center border">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[9px] font-mono text-stone-400 leading-none">DOMISILI SEKARANG</p>
                    <p className="text-xs font-bold text-stone-800 mt-0.5">Yehsumbul, Jembrana, Bali, ID</p>
                  </div>
                </div>
              </div>

              {/* Morse Code Box representing Dimas's birth location initials */}
              <div className="p-3 bg-[#e4dac6]/40 rounded-xl border border-[#b8ae9d]/50 font-mono text-[9px] text-stone-600 space-y-1">
                <div className="flex justify-between font-black uppercase text-stone-700">
                  <span>SANDI MORSE INITIAL (DFH)</span>
                  <span>-.. ..-. ....</span>
                </div>
                <p className="text-[8px] leading-tight text-stone-500">
                  Ditetapkan di Kantor Telegraf Negara Republik Indonesia Cabang Bali, Jembrana Barat.
                </p>
              </div>

            </div>

          </div>

          {/* RIGHT COLUMN: The Interactive Cabinet Screen displaying tabs */}
          <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
            
            {/* Display Screen paper background */}
            <div className="bg-[#ECE6D8] border-2 border-[#BDB5A1] rounded-2xl p-2 flex flex-col flex-1 min-h-[460px]">
              
              <div className="bg-[#FDFBF7] rounded-xl border border-black/15 shadow-md flex-grow flex flex-col overflow-hidden relative">
                
                {/* Ledger scanline layout decoration */}
                <div className="absolute inset-0 bg-[#cbd5e1]/10 pointer-events-none z-10" />

                {/* TAB VIEW 1: BIODATA & BIOGRAPHY */}
                {activeTab === 'profil' && (
                  <div className="p-5 flex-1 flex flex-col overflow-y-auto space-y-4 animate-fadeIn">
                    
                    {/* Header stamp / document banner */}
                    <div className="flex justify-between items-start border-b-2 border-dashed border-[#E8E2D5] pb-3">
                      <div>
                        <span className="text-[9px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                          DOKUMEN KEPENDUDUKAN RESMI
                        </span>
                        <h2 className="text-xl font-black font-serif text-[#2C2924] mt-1">BIODATA LENGKAP</h2>
                      </div>
                      
                      {/* Visual Seal stamp */}
                      <div className="w-16 h-16 rounded-full border-4 border-[#4E6E58]/30 flex flex-col items-center justify-center text-[#4E6E58] font-bold text-[8px] uppercase -rotate-12 border-double select-none">
                        <span className="leading-tight">D.F.H</span>
                        <span className="leading-tight border-t border-[#4E6E58]/40 pt-0.5 font-sans font-extrabold">TERVERIFIKASI</span>
                      </div>
                    </div>

                    {/* Biography text */}
                    <div className="prose prose-stone font-serif text-xs sm:text-sm text-stone-700 space-y-3 leading-relaxed">
                      <p className="first-letter:text-3xl first-letter:font-black first-letter:text-[#4E6E58] first-letter:mr-2 first-letter:float-left">
                        Perkenalkan, nama saya <strong>Dimas Fahril Hasan</strong>. Saya lahir di pulau Bali yang asri pada tanggal 3 April 2007. Saat ini, saya menetap di Desa Yehsumbul, wilayah pesisir indah di Kabupaten Jembrana, Bali Barat. Saya merupakan jiwa muda yang gemar mengeksplorasi ilmu baru secara disiplin dan tekun.
                      </p>
                      <p>
                        Kecintaan saya pada bidang teknologi menuntun saya untuk mengambil jalur akademik sistem informasi. Melalui platform interaktif bernuansa skeuomorfik retro ini, Anda dapat menjangkau asisten telegraf kecerdasan buatan saya, meneliti riwayat perjalanan pendidikan saya, serta memantau fokus bakat yang sedang saya kembangkan secara teratur.
                      </p>
                    </div>

                    {/* Official Ledger Lines Details */}
                    <div className="divide-y divide-dashed divide-[#fc0000]/10 border-t border-[#E8E2D5] mt-4 pt-2">
                      <div className="grid grid-cols-12 py-2 text-xs font-mono items-center">
                        <span className="col-span-4 font-black uppercase text-stone-500">Nama Lengkap</span>
                        <span className="col-span-8 font-serif font-black text-stone-850">Dimas Fahril Hasan</span>
                      </div>

                      <div className="grid grid-cols-12 py-2 text-xs font-mono items-center">
                        <span className="col-span-4 font-black uppercase text-stone-500">Tempat Lahir</span>
                        <span className="col-span-8 font-serif font-black text-stone-850">Bali, Indonesia</span>
                      </div>

                      <div className="grid grid-cols-12 py-2 text-xs font-mono items-center">
                        <span className="col-span-4 font-black uppercase text-stone-500">Tanggal Lahir</span>
                        <span className="col-span-8 font-bold text-stone-850">03 April 2007</span>
                      </div>

                      <div className="grid grid-cols-12 py-2 text-xs font-mono items-center">
                        <span className="col-span-4 font-black uppercase text-stone-500">Alamat Rumah</span>
                        <span className="col-span-8 font-bold text-stone-850">Yehsumbul, Jembrana, Bali</span>
                      </div>

                      <div className="grid grid-cols-12 py-2 text-xs font-mono items-center">
                        <span className="col-span-4 font-black uppercase text-stone-500">Status Akademis</span>
                        <span className="col-span-8 font-bold text-emerald-800">Aktif Mahasiswa Sarjana (S1)</span>
                      </div>
                    </div>

                  </div>
                )}

                {/* TAB VIEW 2: EDUCATION TIMELINE */}
                {activeTab === 'pendidikan' && (
                  <div className="p-5 flex-1 flex flex-col overflow-y-auto space-y-4 animate-fadeIn">
                    
                    <div className="border-b-2 border-dashed border-[#E8E2D5] pb-3">
                      <span className="text-[9px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                        MEMORANDUM PERJALANAN AKADEMIK
                      </span>
                      <h2 className="text-xl font-black font-serif text-[#2C2924] mt-1">RIWAYAT PENDIDIKAN</h2>
                    </div>

                    {/* Timeline elements */}
                    <div className="relative border-l-2 border-[#b8ae9d] ml-3 pl-6 py-2 space-y-6">
                      
                      {/* Node 1: Universitas Muhammadiyah Jember */}
                      <div className="relative">
                        {/* Brass Indicator bullet */}
                        <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-[#4E6E58] border-4 border-[#ECE6D8] shadow-sm"></div>
                        
                        <div className="bg-[#F2EDE1]/40 p-4 rounded-xl border border-black/5 hover:border-black/10 transition-all">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                            <span className="text-xs font-mono font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              PENDIDIKAN TINGGI (AKTIF)
                            </span>
                            <span className="text-[10px] font-mono font-bold text-stone-500">Tahun 2025 - Sekarang</span>
                          </div>
                          
                          <h3 className="text-base font-serif font-black text-stone-900 mt-2">
                            Universitas Muhammadiyah Jember
                          </h3>
                          <p className="text-xs font-bold text-stone-600 mt-0.5">
                            Program Studi Sarjana (S1) Sistem Informasi (IT)
                          </p>
                          <p className="text-xs font-serif italic text-stone-500 mt-2 leading-relaxed">
                            Sedang giat mempelajari ilmu rekayasa data, basis data relasional, logika rekayasa perangkat lunak modern, serta analisis fungsional sistem informasi guna menunjang transformasi praktis dunia teknologi.
                          </p>
                        </div>
                      </div>

                      {/* Node 2: MAN 2 Jembrana */}
                      <div className="relative">
                        {/* Muted copper bullet */}
                        <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-[#A63D40] border-4 border-[#ECE6D8] shadow-sm"></div>
                        
                        <div className="bg-[#F2EDE1]/40 p-4 rounded-xl border border-black/5 hover:border-black/10 transition-all">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                            <span className="text-xs font-mono font-black text-red-800 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                              MA / SEKOLAH MENENGAH (LULUS)
                            </span>
                            <span className="text-[10px] font-mono font-bold text-stone-500">Hingga Tahun 2025</span>
                          </div>
                          
                          <h3 className="text-base font-serif font-black text-stone-900 mt-2">
                            Madrasah Aliyah Negeri (MAN) 2 Jembrana
                          </h3>
                          <p className="text-xs font-semibold text-stone-600 mt-0.5">
                            Kabupaten Jembrana, Bali Barat
                          </p>
                          <p className="text-xs font-serif italic text-stone-500 mt-2 leading-relaxed">
                            Mempelajari pokok-pokok keilmuan sekuler maupun keagamaan dengan budi pekerti luhur. Aktif sebagai perwakilan minat seni baca Al-Qur'an (tilawah) dan kegiatan olahraga kesiswaan.
                          </p>
                        </div>
                      </div>

                    </div>

                    {/* Motto card below */}
                    <div className="p-3.5 bg-amber-50/30 border border-amber-200/50 rounded-xl flex items-start gap-2.5">
                      <span className="text-lg">💡</span>
                      <p className="text-xs font-serif text-stone-600 leading-normal italic">
                        "Pendidikan bukanlah akhir dari pencarian ilmu, melainkan sekadar permulaan dari kewajiban membagikan pencerahan kepada kemaslahatan hidup bersama."
                      </p>
                    </div>

                  </div>
                )}

                {/* TAB VIEW 3: SKILLS EXHIBITION COMPARTMENT */}
                {activeTab === 'kemampuan' && (
                  <div className="p-5 flex-1 flex flex-col overflow-y-auto space-y-4 animate-fadeIn">
                    
                    <div className="border-b-2 border-dashed border-[#E8E2D5] pb-3 flex justify-between items-center">
                      <div>
                        <span className="text-[9px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                          PETA PRESTASI DAN MINAT BAKAT
                        </span>
                        <h2 className="text-xl font-black font-serif text-[#2C2924] mt-1">KEMAMPUAN UTAMA</h2>
                      </div>
                      
                      <div className="flex items-center gap-1.5 bg-stone-100 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold text-[#6D6556]">
                        <Compass className="w-4 h-4 text-amber-700 animate-spin" style={{ animationDuration: '6s' }} />
                        <span>Interactive Focus</span>
                      </div>
                    </div>

                    <p className="text-xs font-serif text-stone-600 leading-relaxed">
                      Tekan tombol selektor mode kompetensi berwarna gelap di panel sebelah kiri untuk memutasikan dial analog skeuomorfik dan membaca evaluasi mendalam per kategori kemampuan di bawah ini:
                    </p>

                    {/* Interactive detail card matching current selected focus from the left */}
                    <div className="bg-[#F2EDE1]/60 p-4 rounded-xl border border-black/10 shadow-sm space-y-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-black shadow-inner"
                          style={{ backgroundColor: focusDetails.color }}
                        >
                          {currentSkillFocus === 'IT' && <FileCode className="w-5 h-5" />}
                          {currentSkillFocus === 'TILAWAH' && <Award className="w-5 h-5" />}
                          {currentSkillFocus === 'FUTSAL' && <Sparkles className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-serif font-black text-stone-900 leading-none">
                              {focusDetails.title}
                            </h3>
                            <span 
                              className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded text-[#FDFBF7]"
                              style={{ backgroundColor: focusDetails.color }}
                            >
                              Skor {focusDetails.percentage}%
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 font-mono mt-0.5 leading-none">
                            Kompilasi Bakat Aktif Dimas Fahril Hasan
                          </p>
                        </div>
                      </div>

                      <p className="text-xs font-serif text-stone-700 leading-relaxed font-semibold">
                        {focusDetails.description}
                      </p>

                      <div className="space-y-1.5 pt-2">
                        <h4 className="text-[10px] font-mono font-black text-stone-550 uppercase tracking-wider">
                          Butir Riwayat / Bukti Kemampuan:
                        </h4>
                        
                        <div className="space-y-1.5">
                          {focusDetails.achievements.map((item, idx) => (
                            <div key={idx} className="flex gap-2.5 items-start text-xs font-sans text-stone-700">
                              <span className="text-[10px] mt-0.5" style={{ color: focusDetails.color }}>✔</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Progressive Bar displays for all simultaneously */}
                    <div className="space-y-2.5 pt-2">
                      <h4 className="text-[10px] font-mono font-black text-stone-500 uppercase tracking-wider">
                        PEMBANDING INTENSITAS BAKAT SIMULTAN
                      </h4>
                      
                      <div className="space-y-2">
                        {/* IT */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-baseline text-xs font-mono">
                            <span className="font-bold text-stone-800">1. Rekayasa Teknologi & Sistem Informasi (IT)</span>
                            <span className="font-bold text-stone-650">85%</span>
                          </div>
                          <div className="w-full bg-[#E8E2D5] h-2 rounded-full overflow-hidden">
                            <div className="bg-[#4E6E58] h-full rounded-full transition-all duration-700" style={{ width: '85%' }}></div>
                          </div>
                        </div>

                        {/* Tilawah */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-baseline text-xs font-mono">
                            <span className="font-bold text-stone-800">2. Seni Keagamaan / Bacaan Merdu (Tilawah Qur'an)</span>
                            <span className="font-bold text-stone-650">75%</span>
                          </div>
                          <div className="w-full bg-[#E8E2D5] h-2 rounded-full overflow-hidden">
                            <div className="bg-[#A63D40] h-full rounded-full transition-all duration-700" style={{ width: '75%' }}></div>
                          </div>
                        </div>

                        {/* Futsal */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-baseline text-xs font-mono">
                            <span className="font-bold text-stone-800">3. Ketangkasan Fisik & Kolaborasi (Futsal)</span>
                            <span className="font-bold text-stone-650">70%</span>
                          </div>
                          <div className="w-full bg-[#E8E2D5] h-2 rounded-full overflow-hidden">
                            <div className="bg-[#886A40] h-full rounded-full transition-all duration-700" style={{ width: '70%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* TAB VIEW 4: DYNAMIC AI TELEGRAM CONSOLE */}
                {activeTab === 'asisten' && (
                  <div className="p-4 flex-1 flex flex-col justify-between overflow-hidden animate-fadeIn h-[440px]">
                    
                    <div className="border-b border-[#E8E2D5] pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[9px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                            TELEGRAF KONSULTASI INTELEKTUAL
                          </span>
                          <h2 className="text-sm font-black font-serif text-[#2C2924] mt-0.5 uppercase">
                            ASISTEN AI TELEGRAF DIMAS
                          </h2>
                        </div>
                        {/* Small green active lamp */}
                        <div className="flex items-center gap-1 font-mono text-[9px] text-[#4E6E58] font-bold">
                          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse inline-block shadow-[0_0_4px_#059669]"></span>
                          <span>ONLINE</span>
                        </div>
                      </div>
                      <p className="text-[9px] text-stone-400 font-serif leading-none mt-1">
                        Tanyakan apa saja seputar Dimas! AI akan membalas dengan akal budi tinggi.
                      </p>
                    </div>

                    {/* Chat Logs Window Panel (Skeuomorphic Sunken scroll area) */}
                    <div 
                      ref={chatContainerRef}
                      className="flex-1 overflow-y-auto my-3 bg-[#f2ede1]/45 rounded-xl border border-black/5 p-3 space-y-3.5 shadow-inner select-text max-h-[265px]"
                    >
                      {chatMessages.map((msg, i) => {
                        const isAssistant = msg.role === 'assistant';
                        
                        return (
                          <div 
                            key={i} 
                            className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'}`}
                          >
                            <div className="flex items-baseline gap-2 mb-1">
                              <span className="text-[8px] font-mono font-bold text-stone-550 uppercase">
                                {isAssistant ? '🤖 TELEGRAFER AI' : '👤 PENGUNJUNG TAMU'}
                              </span>
                              <span className="text-[8.5px] text-stone-400 font-mono">{msg.time}</span>
                            </div>

                            <div 
                              className={`p-3 rounded-xl text-xs font-serif leading-relaxed max-w-[85%] shadow-xs whitespace-pre-line border ${
                                isAssistant 
                                  ? 'bg-[#FDFBF7] border-stone-200 text-stone-900' 
                                  : 'bg-[#4E6E58] text-white border-emerald-950 font-sans'
                              }`}
                            >
                              {msg.content}
                            </div>
                          </div>
                        );
                      })}

                      {isSending && (
                        <div className="flex flex-col items-start">
                          <span className="text-[8px] font-mono font-bold text-stone-550 uppercase mb-1">
                            🤖 SEDANG MENGETIK KAWAT...
                          </span>
                          <div className="bg-[#FDFBF7] p-3 rounded-xl border border-stone-200 text-stone-500 text-xs italic flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-500 animate-[bounce_0.6s_infinite]"></span>
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-500 animate-[bounce_0.6s_infinite_0.2s]"></span>
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-500 animate-[bounce_0.6s_infinite_0.4s]"></span>
                          </div>
                        </div>
                      )}

                      {chatError && (
                        <div className="text-center p-2 text-[10px] font-mono text-[#A63D40] bg-red-50 rounded-lg border border-red-200/50">
                          ⚠️ {chatError}
                        </div>
                      )}
                    </div>

                    {/* Chat Input form */}
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => {
                          setChatInput(e.target.value);
                          if (e.target.value.length % 3 === 0) {
                            triggerSound(() => playTypewriterClick(1.05 + Math.random() * 0.15));
                          }
                        }}
                        placeholder="Ketik pertanyaan Anda tentang Dimas di sini..."
                        className="flex-1 bg-[#FDFBF7] border border-black/20 focus:border-[#4E6E58] outline-none rounded-xl p-2.5 text-xs font-sans placeholder-stone-400 font-medium shadow-inner"
                      />
                      <button
                        type="submit"
                        disabled={isSending || !chatInput.trim()}
                        className="bg-[#4E6E58] text-white py-2 px-4 rounded-xl border border-emerald-950 hover:bg-emerald-700 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed font-mono text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Kirim</span>
                      </button>
                    </form>

                  </div>
                )}

              </div>

              {/* Status footer bar of the card cabinet */}
              <div className="bg-[#F2EDE1] p-3 border-t border-black/10 rounded-b-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 text-[10px] font-mono text-[#6D6556]/80 font-bold">
                <div className="flex gap-4">
                  <span>SALURAN: TELEX-NATIVE</span>
                  <span>ENKRIPSI: SEKURITAS TINGGI</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>STAMPEL RESMI NO. 20070403</span>
                  <Award className="w-3.5 h-3.5 text-amber-705" />
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* BOTTOM AUDIT STRIP - Morse translation banner */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-3.5 bg-[#ECE6D8] rounded-xl border border-black/10 shadow-sm text-[10px] font-mono text-[#6D6556] gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-6 font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 block shadow-[0_0_4px_rgba(5,150,105,0.7)]" />
              STATUS SINKRONISI DATA: PRIMA
            </span>
            <span>PEMILIK REKENING RETRO: DIMAS FAHRIL HASAN</span>
            <span>SISTEM INFORMASI (SI) UNIVERSITAS MUHAMMADIYAH JEMBER</span>
          </div>
          <div className="italic text-center sm:text-right font-serif text-xs text-[#2C2924] font-semibold">
            "Sopan santun adalah modal utama dalam kesuksesan finansial dan karier."
          </div>
        </div>

      </div>

    </div>
  );
}
