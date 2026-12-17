import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import Lenis from 'lenis';
import { 
  Sparkles, 
  Check, 
  Upload, 
  Camera, 
  Cpu, 
  Zap, 
  Target, 
  Smartphone, 
  FileText, 
  ShieldCheck, 
  UserCheck,
  Share2, 
  Mail, 
  Phone, 
  MapPin, 
  Menu,
  X,
  Globe,
  Layers,
  Filter,
  Grid,
  Leaf,
  Info,
  Lightbulb,
  Activity,
  BookOpen
} from 'lucide-react';

const DISEASE_DETAILS = {
  healthy: {
    displayName: 'Healty (Sehat)',
    description: 'Daun dalam kondisi sehat, berwarna hijau segar, dan tidak menunjukkan gejala serangan hama maupun penyakit',
    recommendation: 'Pertahankan penyiraman teratur, pemupukan berimbang, dan sanitasi lahan secara berkala'
  },
  leaf_curl: {
    displayName: 'Leaf Curl (Daun Keriting)',
    description: 'Daun berpostur keriting',
    recommendation: 'Basmi hama pembawa virus menggunakan insektisida'
  },
  leaf_spot: {
    displayName: 'Leaf Spot (Bercak Daun)',
    description: 'Terdapat bercak-bercak cokelat hingga kehitaman pada permukaan daun akibat infeksi jamur',
    recommendation: 'Pangkas daun yang terinfeksi dan semprotkan fungisida sesuai dosis anjuran'
  },
  whitefly: {
    displayName: 'White Fly (Lalat Putih)',
    description: 'Daun dihinggapi koloni kutu kebul atau lalat putih kecil di bagian bawah daun',
    recommendation: 'Pasang perangkap likat kuning dan aplikasikan insektisida pengendali kutu kebul'
  },
  yellowish: {
    displayName: 'Yellowish (Kekuningan)',
    description: 'Daun mengalami klorosis atau menguning akibat serangan virus maupun kekurangan unsur hara',
    recommendation: 'Berikan pupuk kaya unsur hara mikro serta kendalikan serangga vektor di sekitar tanaman'
  }
};

const ALL_CLASSES_ORDER = [
  { key: 'healthy', label: 'Healty (Sehat)' },
  { key: 'leaf_curl', label: 'Leaf Curl (Daun Keriting)' },
  { key: 'leaf_spot', label: 'Leaf Spot (Bercak Daun)' },
  { key: 'whitefly', label: 'White Fly (Lalat Putih)' },
  { key: 'yellowish', label: 'Yellowish (Kekuningan)' }
];

const normalizeClassKey = (rawName = '') => {
  const cleaned = rawName.toLowerCase().replace(/[\s_-]+/g, '');
  if (cleaned.includes('heal') || cleaned.includes('sehat')) return 'healthy';
  if (cleaned.includes('curl') || cleaned.includes('keriting')) return 'leaf_curl';
  if (cleaned.includes('spot') || cleaned.includes('bercak')) return 'leaf_spot';
  if (cleaned.includes('white') || cleaned.includes('lalat') || cleaned.includes('kutu')) return 'whitefly';
  if (cleaned.includes('yellow') || cleaned.includes('kuning')) return 'yellowish';
  return 'healthy';
};

// Komponen Animasi Rolling Numbers
function RollingNumber({ value, duration = 1.6 }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(count, value, { duration, ease: 'easeOut' });
    return () => controls.stop();
  }, [count, value, duration]);

  return <motion.span>{rounded}</motion.span>;
}

// Konfigurasi reusable untuk animasi masuk card & hover yang sama dan seimbang (Motion.dev)
const cardEntrance = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 'some' },
  transition: { duration: 0.45, ease: 'easeOut' }
};

const cardHover = {
  y: -6,
  scale: 1.02,
  transition: { duration: 0.2, ease: 'easeOut' }
};

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [demoStage, setDemoStage] = useState('initial'); // 'initial' | 'choice' | 'classification'
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // Inisialisasi Lenis Smooth Scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Deteksi section aktif pada saat scroll untuk Topbar
  useEffect(() => {
    const sectionIds = ['home', 'about', 'technology', 'features'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setPredictionResult(null);
      setUploadError('');
      setDemoStage('choice');
    }
  };

  // Tombol Kembali -> Kembali ke tampilan awal upload gambar
  const handleBackToInitial = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setPredictionResult(null);
    setDemoStage('initial');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Tombol Muat Ulang -> Mengosongkan history gambar lama dan otomatis memilih gambar baru untuk diprediksi
  const handleReloadToChoice = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setPredictionResult(null);
    setDemoStage('initial');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setUploadError('Unggah foto daun cabai Anda terlebih dahulu agar AI dapat mendeteksi kondisinya secara akurat.');
      return;
    }

    setUploadError('');
    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || 'Gagal memproses gambar.');
      }

      const topKey = normalizeClassKey(data.prediction);
      const info = DISEASE_DETAILS[topKey] || {
        displayName: data.prediction,
        description: 'Kondisi daun cabai terdeteksi oleh model klasifikasi',
        recommendation: 'Lakukan pemantauan rutin pada tanaman cabai Anda'
      };

      const probMap = {};
      (data.all_predictions || []).forEach((item) => {
        const k = normalizeClassKey(item.class_name);
        probMap[k] = Number(item.confidence_percent ?? (item.confidence * 100)).toFixed(2);
      });

      const orderedProbabilities = ALL_CLASSES_ORDER.map((cls) => ({
        key: cls.key,
        label: cls.label,
        percent: probMap[cls.key] !== undefined ? probMap[cls.key] : '0.00',
        isTop: cls.key === topKey
      }));

      setPredictionResult({
        title: info.displayName,
        confidenceText: `${Math.round(Number(data.confidence_percent ?? data.confidence * 100))}%`,
        description: info.description,
        recommendation: info.recommendation,
        probabilities: orderedProbabilities
      });
      setDemoStage('classification');
    } catch (err) {
      alert('Gagal terhubung ke server backend FastAPI.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] text-[#666666] font-['League_Spartan'] min-h-screen">
      
      {/* 1. HEADER / NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Brand Name */}
          <div className="flex items-center gap-3">
            {/* Ubah path '/chili-icon.png' sesuai dengan nama/lokasi file PNG kamu di folder public */}
            <img src="/chili_icon.png" alt="Chili AI Icon" className="w-10 h-10 object-contain" />
            <span 
              className="tracking-tight"
              style={{ 
                fontFamily: "'Koulen', sans-serif", 
                fontSize: '26px', 
                color: '#CF0F0F',
                letterSpacing : '2px',
                fontWeight: 400
              }}
            >
              CHILI AI
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-gray-700">
            {['Home', 'About', 'Technology', 'Features'].map((item) => {
              const id = item.toLowerCase();
              const isActive = activeSection === id;
              return (
                <a 
                  key={item}
                  href={`#${id}`}
                  onClick={() => setActiveSection(id)}
                  className={`relative py-1 transition-colors ${isActive ? 'text-[#CF0F0F]' : 'text-[#000000] hover:text-[#CF0F0F]'}`}
                  style={{ 
                    fontFamily: "'Kulim Park', sans-serif", 
                    fontSize: '22px', 
                    fontWeight: 600
                  }}
                >
                  {item}
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[3px] bg-[#CF0F0F] rounded-full"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* CTA Button */}
          <div className="hidden md:block">
            <motion.a 
              href="#demo" 
              whileTap={{ scale: 0.95 }}
              className="bg-[#CF0F0F] hover:bg-[#b00c0c] text-white px-8 py-2 rounded-full transition-all shadow-md hover:shadow-lg inline-block"
              style={{ 
                fontFamily: "'Kulim Park', sans-serif", 
                fontSize: '20px', 
                fontWeight: 600 
              }}
            >
              Get Started
            </motion.a>
          </div>

          {/* Mobile Hamburger Button */}
          <motion.button 
            whileTap={{ scale: 0.9 }}
            className="md:hidden text-gray-700" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </motion.button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 flex flex-col gap-3">
            {['Home', 'About', 'Technology', 'Features'].map((item) => {
              const id = item.toLowerCase();
              const isActive = activeSection === id;
              return (
                <a 
                  key={item}
                  href={`#${id}`} 
                  onClick={() => {
                    setActiveSection(id);
                    setIsMenuOpen(false);
                  }}
                  className={`relative px-3 py-1.5 rounded-lg transition-colors ${isActive ? 'text-[#CF0F0F] bg-red-50' : 'text-gray-800 hover:text-[#CF0F0F]'}`}
                  style={{ 
                    fontFamily: "'Kulim Park', sans-serif", 
                    fontSize: '20px', 
                    fontWeight: 600 
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#CF0F0F] rounded-full"
                    />
                  )}
                  {item}
                </a>
              );
            })}
            <motion.a 
              href="#demo" 
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMenuOpen(false)} 
              className="bg-[#CF0F0F] text-white text-center py-2 rounded-full mt-1"
              style={{ 
                fontFamily: "'Kulim Park', sans-serif", 
                fontSize: '18px', 
                fontWeight: 600 
              }}
            >
              Get Started
            </motion.a>
          </div>
        )}
      </header>

      {/* 2. HERO / HOME SECTION */}
      <section 
      id="home" 
      className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-6"
      style={{
        backgroundColor: '#FAFAFA',
        backgroundSize: '24px 24px, 100% 100%'
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Teks Kiri */}
          <div className="space-y-6">
            
            {/* Badge AI-Powered Classification */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-50 rounded-full border border-red-100">
              <Sparkles size={18} className="text-[#CF0F0F]" />
              <span 
                style={{ 
                  fontFamily: "'Kulim Park', sans-serif", 
                  fontWeight: 600, 
                  fontSize: '14px', 
                  color: '#CF0F0F' 
                }}
              >
                AI-Powered Classification
              </span>
            </div>

            {/* Judul Utama */}
            <h2 
              className="text-[42px] leading-[40px] sm:text-[56px] sm:leading-[52px] md:text-[76px] md:leading-[68px]"
              style={{ 
                fontFamily: "'League Spartan', sans-serif", 
                fontWeight: 600, 
                letterSpacing: '0.002em',
                color: '#000000'
              }}
            >
              Klasifikasi <span style={{ color: '#CF0F0F' }}>Penyakit Daun Cabai</span> dengan AI
            </h2>

            {/* Deskripsi */}
            <p 
              style={{ 
                fontFamily: "'Lekton', sans-serif", 
                fontWeight: 600, 
                fontSize: '18px', 
                lineHeight: '28px', 
                letterSpacing: '0.02em', 
                color: '#666666' 
              }}
            >
              Sistem cerdas berbasis Deep Learning untuk mengidentifikasi jenis penyakit cabai secara secara akurat dan real-time.
            </p>

            {/* Tombol CTA */}
            <div className="flex flex-wrap gap-3 sm:gap-6">
              
              {/* Tombol Coba Sekarang */}
              <motion.a 
                href="#demo" 
                whileTap={{ scale: 0.95 }}
                className="bg-[#CF0F0F] hover:bg-[#b00c0c] px-4 py-2 sm:px-5 sm:py-3 rounded-full transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 sm:gap-3 text-[15px] leading-[28px] sm:text-[18px] sm:leading-[40px]"
                style={{ 
                  fontFamily: "'Lekton', sans-serif", 
                  fontWeight: 600, 
                  letterSpacing: '0.02em', 
                  color: '#FFFFFF' 
                }}
              >

                <img src="/study.png" alt="Icon Coba" className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
                Coba Sekarang
              </motion.a>

              {/* Tombol Pelajari Lebih */}
              <motion.a 
                href="#about" 
                whileTap={{ scale: 0.95 }}
                className="group bg-[#FFFFFF] border-2 border-gray-300 hover:border-[#CF0F0F] text-[#000000] hover:text-[#CF0F0F] px-4 py-2 sm:px-5 sm:py-1 rounded-full transition-all flex items-center justify-center gap-2 sm:gap-3 text-[15px] leading-[28px] sm:text-[18px] sm:leading-[40px]"
                style={{ 
                  fontFamily: "'Lekton', sans-serif", 
                  fontWeight: 700, 
                  letterSpacing: '0.02em'
                }}
              >
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 transition-colors" />
                Pelajari Lebih
              </motion.a>
            </div>

            {/* Ringkasan Statistik */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
              <div>
                <h3 
                  style={{ 
                    fontFamily: "'League Spartan', sans-serif", 
                    fontWeight: 800, 
                    fontSize: '40px', 
                    letterSpacing: '0.02em',
                    color: '#CF0F0F' 
                  }}
                >
                  <RollingNumber value={94} />
                </h3>
                <p 
                  style={{ 
                    fontFamily: "'Lekton', sans-serif", 
                    fontWeight: 700, 
                    fontSize: '18px', 
                    lineHeight: '2px',
                    letterSpacing: '0.02em', 
                    color: '#666666' 
                  }}
                >
                  Akurasi %
                </p>
              </div>

              <div>
                <h3 
                  style={{ 
                    fontFamily: "'League Spartan', sans-serif", 
                    fontWeight: 800, 
                    fontSize: '40px', 
                    letterSpacing: '0.02em',
                    color: '#CF0F0F' 
                  }}
                >
                  <RollingNumber value={5} />
                </h3>
                <p 
                  style={{ 
                    fontFamily: "'Lekton', sans-serif", 
                    fontWeight: 700, 
                    fontSize: '18px',
                    lineHeight: '2px', 
                    letterSpacing: '0.02em', 
                    color: '#666666' 
                  }}
                >
                  Kategori
                </p>
              </div>

              <div>
                <h3 
                  style={{ 
                    fontFamily: "'League Spartan', sans-serif", 
                    fontWeight: 800, 
                    fontSize: '40px', 
                    letterSpacing: '0.02em',
                    color: '#CF0F0F' 
                  }}
                >
                  <RollingNumber value={100} />
                </h3>
                <p 
                  style={{ 
                    fontFamily: "'Lekton', sans-serif", 
                    fontWeight: 700, 
                    fontSize: '18px', 
                    lineHeight: '2px',
                    letterSpacing: '0.02em', 
                    color: '#666666' 
                  }}
                >
                  + Prediksi
                </p>
              </div>
            </div>

          </div>

          {/* Gambar Kanan */}
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="rounded-3xl overflow-hidden shadow-2xl"
            >
              <img 
                src="/chili-image.jpg" 
                alt="Chili AI Hero" 
                className="w-full h-[550px] object-cover"
              />
            </motion.div>
          </div>

        </div>
      </section>

      {/* 3. ABOUT SECTION */}
      <section id="about" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-widest uppercase text-red-500 bg-red-50 px-3 py-1 rounded-md">About System</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mt-3">Tentang <span className="text-[#D92323]">Chili AI</span></h2>
            <p className="mt-4 text-lg">
              Sistem klasifikasi otomatis yang memanfaatkan teknologi Deep Learning untuk mengidentifikasi jenis penyakit daun pada tanaman cabai dengan akurasi tinggi.
            </p>
          </div>

          {/* Box Misi Kami */}
          <motion.div
            {...cardEntrance}
            whileHover={cardHover}
            className="bg-[#FAFAFA] rounded-2xl p-8 mb-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-6"
          >
            <div className="w-16 h-16 bg-[#D92323] rounded-2xl flex items-center justify-center text-white shrink-0">
              <Target size={32} />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-gray-900">Misi Kami</h3>
              <p>Mengembangkan solusi AI yang dapat membantu industri pertanian dan petani lokal untuk mendeteksi penyakit tanaman cabai secara dini.</p>
              <div className="flex flex-wrap gap-6 pt-2">
                <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                  <Check className="w-5 h-5 text-[#D92323]" /> Akurasi Tinggi 94%+
                </span>
                <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                  <Check className="w-5 h-5 text-[#D92323]" /> Hasil Real-Time
                </span>
                <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                  <Check className="w-5 h-5 text-[#D92323]" /> Mudah Digunakan
                </span>
              </div>
            </div>
          </motion.div>

          {/* 5 Card Kecil Output AI */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { name: 'Healthy', desc: 'Daun yang sehat', icon: '🌱' },
              { name: 'Leaf Curl', desc: 'Daun keriting/kuning', icon: '🍃' },
              { name: 'Leaf Spot', desc: 'Daun yang memiliki bercak', icon: '🍂' },
              { name: 'Whitefly', desc: 'Daun yang dihinggapi lalat putih', icon: '🦟' },
              { name: 'Yellowish', desc: 'Daun yang menguning', icon: '🌾' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: 'easeOut' }}
                whileHover={cardHover}
                className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow text-center"
              >
                <div className="text-3xl mb-2">{item.icon}</div>
                <h4 className="font-bold text-gray-900">{item.name}</h4>
                <p className="text-xs mt-1 text-gray-500">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TECHNOLOGY SECTION */}
      <section id="technology" className="py-16 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-widest uppercase text-red-500 bg-red-50 px-3 py-1 rounded-md">Technology Tech</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mt-3">Teknologi <span className="text-[#D92323]">Canggih</span></h2>
            <p className="mt-4 text-lg">Dibangun dengan teknologi terkini dalam bidang Deep Learning dan Web Development.</p>
          </div>

          {/* Grid 3 Kolom Tools */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: 0, ease: 'easeOut' }}
              whileHover={cardHover}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col justify-between items-center"
            >
              <div>
                <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <Cpu size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">PyTorch</h3>
                <p className="text-sm mt-2">Framework Deep Learning dinamis berbasis Python untuk melatih dan menyempurnakan model klasifikasi citra secara presisi.</p>
              </div>
              <span className="mt-6 px-4 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-200">
                Deep Learning
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
              whileHover={cardHover}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col justify-between items-center"
            >
              <div>
                <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <Zap size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">FastAPI</h3>
                <p className="text-sm mt-2">Web Framework Python modern berkinerja tinggi untuk membangun REST API inferensi AI secara real-time.</p>
              </div>
              <span className="mt-6 px-4 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-full border border-yellow-200">
                Backend
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: 0.16, ease: 'easeOut' }}
              whileHover={cardHover}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col justify-between items-center"
            >
              <div>
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <Layers size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">ResNet50</h3>
                <p className="text-sm mt-2">Arsitektur Residual Network 50-lapisan untuk mengekstraksi fitur visual kompleks pada citra.</p>
              </div>
              <span className="mt-6 px-4 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-200">
                AI Model
              </span>
            </motion.div>
          </div>

          {/* Sub-section Arsitektur Model */}
          <motion.div
            {...cardEntrance}
            className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100"
          >
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">Arsitektur Model</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <motion.div whileHover={cardHover} className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-red-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Upload size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Input Layer</h4>
                <p className="text-xs text-gray-500 mt-1">224x224 RGB</p>
              </motion.div>
              <motion.div whileHover={cardHover} className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-amber-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Filter size={24} />
                </div>
                <h4 className="font-bold text-gray-900">ResNet50 Backbone</h4>
                <p className="text-xs text-gray-500 mt-1">Feature Extraction</p>
              </motion.div>
              <motion.div whileHover={cardHover} className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-yellow-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Grid size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Pooling</h4>
                <p className="text-xs text-gray-500 mt-1">Dimension Reduction</p>
              </motion.div>
              <motion.div whileHover={cardHover} className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-green-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Cpu size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Custom Classifier Head</h4>
                <p className="text-xs text-gray-500 mt-1">5 Classes Output</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. FEATURES SECTION */}
      <section id="features" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-widest uppercase text-red-500 bg-red-50 px-3 py-1 rounded-md">Features</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mt-3">Fitur <span className="text-[#D92323]">Unggulan</span></h2>
            <p className="mt-4 text-lg">Berbagai fitur canggih yang membuat sistem kami menjadi solusi terbaik untuk prediksi penyakit tanaman cabai.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: 0, ease: 'easeOut' }}
              whileHover={cardHover}
              className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-amber-400 text-white rounded-lg flex items-center justify-center mb-4">
                <Zap size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Real-Time Processing</h3>
              <p className="text-sm">Proses analisis gambar dalam hitungan detik dengan hasil yang akurat dan responsif.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: 0.06, ease: 'easeOut' }}
              whileHover={cardHover}
              className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-cyan-500 text-white rounded-lg flex items-center justify-center mb-4">
                <Target size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">High Accuracy</h3>
              <p className="text-sm">Model terlatih dengan akurasi tinggi mencapai estimasi 94%+ dalam mengklasifikasi.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: 0.12, ease: 'easeOut' }}
              whileHover={cardHover}
              className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-indigo-500 text-white rounded-lg flex items-center justify-center mb-4">
                <Smartphone size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Responsive Design</h3>
              <p className="text-sm">Tampilan yang responsif dan dapat diakses dari berbagai perangkat mobile dan desktop.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: 0.18, ease: 'easeOut' }}
              whileHover={cardHover}
              className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-rose-500 text-white rounded-lg flex items-center justify-center mb-4">
                <FileText size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Detailed Insights</h3>
              <p className="text-sm">Informasi lengkap tentang kondisi tanaman cabai dan rekomendasi penanganan.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: 0.24, ease: 'easeOut' }}
              whileHover={cardHover}
              className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-purple-500 text-white rounded-lg flex items-center justify-center mb-4">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Secure & Private</h3>
              <p className="text-sm">Gambar di-proses secara aman dan tidak disimpan di server untuk menjaga privasi.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
              whileHover={cardHover}
              className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-emerald-500 text-white rounded-lg flex items-center justify-center mb-4">
                <UserCheck size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Easy to Use</h3>
              <p className="text-sm">Antarmuka intuitif yang mudah digunakan bahkan untuk pengguna pertama kali.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS SECTION */}
      <section className="py-16 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900">Cara Kerja</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-12 right-12 h-1 bg-red-200 -z-0"></div>

            {[
              { step: '1', title: 'Upload Gambar', desc: 'Pilih atau drag foto daun cabai yang ingin dianalisis' },
              { step: '2', title: 'AI Analysis', desc: 'Model CNN menganalisis pola visual gambar' },
              { step: '3', title: 'Classification', desc: 'Sistem mengklasifikasikan jenis penyakit' },
              { step: '4', title: 'Get Results', desc: 'Terima hasil analisis dengan rekomendasi' },
            ].map((st, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: 'easeOut' }}
                whileHover={cardHover}
                className="relative z-10 text-center flex flex-col items-center"
              >
                <div className="w-16 h-16 bg-[#D92323] text-white rounded-full font-extrabold text-2xl flex items-center justify-center mb-4 shadow-lg border-4 border-white">
                  {st.step}
                </div>
                <h3 className="font-bold text-xl text-gray-900">{st.title}</h3>
                <p className="text-sm mt-2 text-gray-500">{st.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DEMO / UPLOAD SECTION */}
      <section id="demo" className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold tracking-widest uppercase text-red-500 bg-red-50 px-3 py-1 rounded-md">Try It Out</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mt-3">Coba <span className="text-[#D92323]">Chili AI</span></h2>
            <p className="mt-4 text-gray-600">
              Upload gambar daun cabai Anda dan biarkan AI kami memprediksi penyakitnya secara real-time.
            </p>
          </div>

          <motion.div
            {...cardEntrance}
            className="bg-[#FAFAFA] p-8 md:p-12 rounded-3xl border border-gray-200 shadow-sm"
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-7 h-7 bg-[#D92323] text-white rounded-md flex items-center justify-center">
                <Upload size={16} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Upload Gambar Daun Cabai</h3>
            </div>

            {/* Input File Tersembunyi untuk Pemilihan Awal, Ganti Gambar, & Muat Ulang */}
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* ==============================================================
                TAHAP 1: TAMPILAN AWAL UPLOAD GAMBAR
               ============================================================== */}
            {demoStage === 'initial' && (
              <>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      const file = e.dataTransfer.files[0];
                      setSelectedFile(file);
                      setPreviewUrl(URL.createObjectURL(file));
                      setPredictionResult(null);
                      setUploadError('');
                      setDemoStage('choice');
                    }
                  }}
                  className="border-2 border-dashed border-red-300 hover:border-[#D92323] bg-white rounded-2xl p-8 text-center transition-colors cursor-pointer relative"
                >
                  <div className="w-16 h-16 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <Upload size={32} />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900">Klik atau drag & drop gambar</h4>
                  <p className="text-sm text-gray-400 mt-1">PNG, JPG, JPEG hingga 10MB</p>

                  <div className="mt-6 inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-xs font-semibold">
                    <Camera size={16} /> Ambil foto daun cabai Anda atau pilih dari galeri
                  </div>
                </div>

                {/* <-- BLOK ERROR --> */}
                {uploadError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left"
                  >
                    <Info size={18} className="text-[#D92323] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-[#7A0C0C]">
                        Oops, foto daun belum dipilih
                      </p>
                      <p className="text-xs text-red-700/90 mt-0.5">
                        {uploadError}
                      </p>
                    </div>
                  </motion.div>
                )}

                <motion.button 
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleAnalyze}
                  className="w-full mt-6 bg-[#D92323] hover:bg-[#b81d1d] text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg cursor-pointer"
                >
                  <Sparkles size={20} /> Analisis Kondisi Daun Sekarang
                </motion.button>
              </>
            )}

            {/* ==============================================================
                TAHAP 2: CHOICE IMAGE
               ============================================================== */}
            {demoStage === 'choice' && previewUrl && (
              <>
                <div className="border-2 border-dashed border-red-300 bg-white rounded-2xl p-8 flex flex-col items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Preview Daun Cabai"
                    className="w-44 h-44 md:w-48 md:h-48 object-cover rounded-2xl shadow-sm"
                  />

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-6 inline-flex items-center gap-2 bg-[#3B3B3B] hover:bg-black text-white px-5 py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span className="w-4 h-4 bg-white text-[#3B3B3B] rounded-full inline-flex items-center justify-center">
                      <X size={11} strokeWidth={3} />
                    </span>
                    Ganti Gambar
                  </motion.button>
                </div>

                <motion.button 
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={isAnalyzing}
                  onClick={handleAnalyze}
                  className="w-full mt-6 bg-[#D92323] hover:bg-[#b81d1d] disabled:opacity-70 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg cursor-pointer"
                >
                  <Sparkles size={20} />
                  {isAnalyzing ? 'Menganalisis Kondisi Daun...' : 'Analisis Kondisi Daun Sekarang'}
                </motion.button>
              </>
            )}

            {/* ==============================================================
                TAHAP 3: CLASSIFICATION
               ============================================================== */}
            {demoStage === 'classification' && previewUrl && predictionResult && (
              <div className="space-y-6">
                {/* Kotak Upload Gambar berisi gambar sebelumnya & nama file */}
                <div className="border-2 border-dashed border-red-300 bg-white rounded-2xl p-8 flex flex-col items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Hasil Preview Daun Cabai"
                    className="w-44 h-44 md:w-48 md:h-48 object-cover rounded-2xl shadow-sm"
                  />
                  <p className="mt-4 text-base md:text-lg font-bold text-gray-900">
                    {selectedFile?.name}
                  </p>
                </div>

                {/* Kartu Penjelasan Prediksi, Confidence, Deskripsi, Rekomendasi & Probabilitas (Animasi Ease In Out) */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeInOut' }}
                  className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100"
                >
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center mb-2 text-[#8BC34A]">
                      <Leaf size={36} fill="#8BC34A" strokeWidth={1.5} />
                    </div>
                    <h4 className="text-2xl md:text-3xl font-extrabold text-[#7A0C0C]">
                      {predictionResult.title}
                    </h4>
                    <div className="mt-2 inline-block bg-[#D92323] text-white px-5 py-1 rounded-md text-xs md:text-sm font-bold">
                      Confidence : {predictionResult.confidenceText}
                    </div>
                  </div>

                  {/* Deskripsi */}
                  <div className="mt-7">
                    <div className="flex items-center gap-2 text-gray-900 font-bold text-base md:text-lg">
                      <span className="w-5 h-5 rounded-full bg-[#D92323] text-white inline-flex items-center justify-center shrink-0">
                        <Info size={13} strokeWidth={2.5} />
                      </span>
                      <span>Deskripsi</span>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-600">
                      {predictionResult.description}
                    </p>
                  </div>

                  {/* Rekomendasi */}
                  <div className="mt-5">
                    <div className="flex items-center gap-2 text-gray-900 font-bold text-base md:text-lg">
                      <Lightbulb size={20} className="text-[#D92323] fill-[#D92323] shrink-0" />
                      <span>Rekomendasi</span>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-600">
                      {predictionResult.recommendation}
                    </p>
                  </div>

                  {/* Probalitas Semua Kelas */}
                  <div className="mt-6">
                    <div className="flex items-center gap-2 text-gray-900 font-bold text-base md:text-lg mb-3">
                      <span className="w-5 h-5 rounded border-2 border-[#D92323] text-[#D92323] inline-flex items-center justify-center shrink-0">
                        <Activity size={13} strokeWidth={2.5} />
                      </span>
                      <span>Probalitas Semua Kelas</span>
                    </div>

                    <div className="space-y-3">
                      {predictionResult.probabilities.map((item) => (
                        <div key={item.key}>
                          <div className="flex justify-between text-xs md:text-sm text-gray-700 font-medium mb-1">
                            <span>{item.label}</span>
                            <span>{item.percent}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${item.percent}%`,
                                backgroundColor: '#D92323'
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Tombol Kembali (ke Tampilan Awal) & Muat Ulang (Kosongkan History & Pilih Gambar Baru) */}
                <div className="grid grid-cols-2 gap-4">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={handleBackToInitial}
                    className="w-full py-3.5 rounded-xl bg-white border-2 border-[#D92323] text-[#D92323] hover:bg-red-50 font-bold text-base md:text-lg transition-colors cursor-pointer"
                  >
                    Kembali
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={handleReloadToChoice}
                    className="w-full py-3.5 rounded-xl bg-[#D92323] hover:bg-[#b81d1d] text-white font-bold text-base md:text-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Muat Ulang
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="bg-[#181C28] text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-gray-800">
            
            {/* Kolom 1 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <img
                  src="/chili_icon.png"
                  alt="Chili AI Icon"
                  className="w-8 h-8 object-contain"
                />
                <span className="text-2xl font-bold text-white tracking-tight">CHILI AI</span>
              </div>
              <p className="text-sm leading-relaxed">
                Sistem mengidentifikasi jenis penyakit daun berbasis AI untuk membantu kemajuan pertanian dan distribusi.
              </p>
            </div>

            {/* Kolom 2 */}
            <div>
              <h4 className="text-white font-bold mb-4">QUICK LINKS</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#home" className="hover:text-[#CF0F0F] transition-colors">Home</a></li>
                <li><a href="#about" className="hover:text-[#CF0F0F] transition-colors">About</a></li>
                <li><a href="#technology" className="hover:text-[#CF0F0F] transition-colors">Technology</a></li>
                <li><a href="#features" className="hover:text-[#CF0F0F] transition-colors">Features</a></li>
              </ul>
            </div>

            {/* Kolom 3 */}
            <div>
              <h4 className="text-white font-bold mb-4">TECHNOLOGY</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> PyTorch</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> FastAPI</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> Deep Learning</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> ResNet50</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> CNN</li>
              </ul>
            </div>

            {/* Kolom 4 */}
            <div>
              <h4 className="text-white font-bold mb-4">CONTACT</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2"><Mail size={16} className="text-[#D92323]" /> info@chiliai.com</li>
                <li className="flex items-center gap-2"><Phone size={16} className="text-[#D92323]" /> +6281234567890</li>
                <li className="flex items-center gap-2"><MapPin size={16} className="text-[#D92323]" /> Medan, Indonesia</li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <p>© 2026 CHILI AI v1.0</p>
            <div className="flex space-x-4">
              <Globe className="w-5 h-5 cursor-pointer hover:text-red-500" />
              <Share2 className="w-5 h-5 cursor-pointer hover:text-red-500" />
              <Mail className="w-5 h-5 cursor-pointer hover:text-red-500" />
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}