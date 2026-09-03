import React, { useState } from 'react';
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
  Grid
} from 'lucide-react';

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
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
            {['Home', 'About', 'Technology', 'Features'].map((item) => (
              <a 
                key={item}
                href={`#${item.toLowerCase()}`} 
                className="hover:text-[#CF0F0F] transition-colors"
                style={{ 
                  fontFamily: "'Kulim Park', sans-serif", 
                  fontSize: '22px', 
                  fontWeight: 600 ,
                  color: '#000000'
                }}
              >
                {item}
              </a>
            ))}
          </nav>

          {/* CTA Button */}
          <div className="hidden md:block">
            <a 
              href="#demo" 
              className="bg-[#CF0F0F] hover:bg-[#b00c0c] text-white px-8 py-2 rounded-full transition-all shadow-md hover:shadow-lg inline-block"
              style={{ 
                fontFamily: "'Kulim Park', sans-serif", 
                fontSize: '20px', 
                fontWeight: 600 
              }}
            >
              Get Started
            </a>
          </div>

          {/* Mobile Hamburger Button */}
          <button 
            className="md:hidden text-gray-700" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 flex flex-col gap-4">
            {['Home', 'About', 'Technology', 'Features'].map((item) => (
              <a 
                key={item}
                href={`#${item.toLowerCase()}`} 
                onClick={() => setIsMenuOpen(false)}
                style={{ 
                  fontFamily: "'Kulim Park', sans-serif", 
                  fontSize: '24px', 
                  fontWeight: 600 
                }}
              >
                {item}
              </a>
            ))}
            <a 
              href="#demo" 
              onClick={() => setIsMenuOpen(false)} 
              className="bg-[#CF0F0F] text-white text-center py-2 rounded-full"
              style={{ 
                fontFamily: "'Kulim Park', sans-serif", 
                fontSize: '24px', 
                fontWeight: 600 
              }}
            >
              Get Started
            </a>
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
              style={{ 
                fontFamily: "'League Spartan', sans-serif", 
                fontWeight: 600, 
                fontSize: '76px', 
                lineHeight: '68px', 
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
            <div className="flex flex-wrap gap-6">
              
              {/* Tombol Coba Sekarang */}
              <a 
                href="#demo" 
                className="bg-[#CF0F0F] hover:bg-[#b00c0c] px-5 py-3 rounded-full transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-3"
                style={{ 
                  fontFamily: "'Lekton', sans-serif", 
                  fontWeight: 600, 
                  fontSize: '18px', 
                  lineHeight: '40px', 
                  letterSpacing: '0.02em', 
                  color: '#FFFFFF' 
                }}
              >

                <img src="/study.png" alt="Icon Coba" className="w-6 h-6 object-contain" />
                Coba Sekarang
              </a>

              {/* Tombol Pelajari Lebih */}
              <a 
                href="#about" 
                className="bg-[#FFFFFF] border-2 border-gray-300 hover:border-gray-400 px-5 py-1 rounded-full transition-all flex items-center justify-center gap-3"
                style={{ 
                  fontFamily: "'Lekton', sans-serif", 
                  fontWeight: 700, 
                  fontSize: '18px', 
                  lineHeight: '40px', 
                  letterSpacing: '0.02em', 
                  color: '#000000' 
                }}
              >
                <img src="/try.png" alt="Icon Pelajari" className="w-6 h-6 object-contain" />
                Pelajari Lebih
              </a>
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
                  80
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
                  4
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
                  1000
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
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src="/chili-image.jpg" 
                alt="Chili AI Hero" 
                className="w-full h-[550px] object-cover"
              />
            </div>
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
          <div className="bg-[#FAFAFA] rounded-2xl p-8 mb-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-6">
            <div className="w-16 h-16 bg-[#D92323] rounded-2xl flex items-center justify-center text-white shrink-0">
              <Target size={32} />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-gray-900">Misi Kami</h3>
              <p>Mengembangkan solusi AI yang dapat membantu industri pertanian dan petani lokal untuk mendeteksi penyakit tanaman cabai secara dini.</p>
              <div className="flex flex-wrap gap-6 pt-2">
                <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                  <Check className="w-5 h-5 text-[#D92323]" /> Akurasi Tinggi 95%+
                </span>
                <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                  <Check className="w-5 h-5 text-[#D92323]" /> Hasil Real-Time
                </span>
                <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                  <Check className="w-5 h-5 text-[#D92323]" /> Mudah Digunakan
                </span>
              </div>
            </div>
          </div>

          {/* 5 Card Kecil Output AI */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { name: 'Healthy', desc: 'Daun yang sehat', icon: '🌱' },
              { name: 'Leaf Curl', desc: 'Daun keriting/kuning', icon: '🍃' },
              { name: 'Leaf Spot', desc: 'Daun yang memiliki bercak', icon: '🍂' },
              { name: 'Whitefly', desc: 'Daun yang dihinggapi lalat putih', icon: '🪰' },
              { name: 'Yellowish', desc: 'Daun yang menguning', icon: '🟡' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow text-center">
                <div className="text-3xl mb-2">{item.icon}</div>
                <h4 className="font-bold text-gray-900">{item.name}</h4>
                <p className="text-xs mt-1 text-gray-500">{item.desc}</p>
              </div>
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
            <p className="mt-4 text-lg">Dibangun dengan teknologi terkini dalam bidang Machine Learning dan Web Development.</p>
          </div>

          {/* Grid 3 Kolom Tools */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col justify-between items-center">
              <div>
                <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <Cpu size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">TensorFlow</h3>
                <p className="text-sm mt-2">Framework Deep Learning untuk membangun dan melatih model Classification Model Network (CNN).</p>
              </div>
              <span className="mt-6 px-4 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-200">
                Deep Learning
              </span>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col justify-between items-center">
              <div>
                <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <Zap size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Flask</h3>
                <p className="text-sm mt-2">Web Framework Python yang ringan dan fleksibel untuk membangun REST API dan aplikasi web.</p>
              </div>
              <span className="mt-6 px-4 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-full border border-yellow-200">
                Backend
              </span>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col justify-between items-center">
              <div>
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <Layers size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">CNN Architecture</h3>
                <p className="text-sm mt-2">Model Convolutional Neural Network dengan beberapa layer untuk ekstraksi fitur visual.</p>
              </div>
              <span className="mt-6 px-4 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-200">
                AI Model
              </span>
            </div>
          </div>

          {/* Sub-section Arsitektur Model */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">Arsitektur Model</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-red-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Upload size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Input Layer</h4>
                <p className="text-xs text-gray-500 mt-1">224x224 RGB</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-amber-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Filter size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Conv Layer</h4>
                <p className="text-xs text-gray-500 mt-1">Feature Extraction</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-yellow-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Grid size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Pooling</h4>
                <p className="text-xs text-gray-500 mt-1">Dimension Reduction</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-green-500 text-white rounded-lg mx-auto flex items-center justify-center mb-3">
                  <Cpu size={24} />
                </div>
                <h4 className="font-bold text-gray-900">Dense Layer</h4>
                <p className="text-xs text-gray-500 mt-1">5 Classes Output</p>
              </div>
            </div>
          </div>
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
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 bg-amber-400 text-white rounded-lg flex items-center justify-center mb-4">
                <Zap size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Real-Time Processing</h3>
              <p className="text-sm">Proses analisis gambar dalam hitungan detik dengan hasil yang akurat dan responsif.</p>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 bg-cyan-500 text-white rounded-lg flex items-center justify-center mb-4">
                <Target size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">High Accuracy</h3>
              <p className="text-sm">Model terlatih dengan akurasi tinggi mencapai estimasi 95%+ dalam mengklasifikasi.</p>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 bg-indigo-500 text-white rounded-lg flex items-center justify-center mb-4">
                <Smartphone size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Responsive Design</h3>
              <p className="text-sm">Tampilan yang responsif dan dapat diakses dari berbagai perangkat mobile dan desktop.</p>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 bg-rose-500 text-white rounded-lg flex items-center justify-center mb-4">
                <FileText size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Detailed Insights</h3>
              <p className="text-sm">Informasi lengkap tentang kondisi tanaman cabai dan rekomendasi penanganan.</p>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 bg-purple-500 text-white rounded-lg flex items-center justify-center mb-4">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Secure & Private</h3>
              <p className="text-sm">Gambar di-proses secara aman dan tidak disimpan di server untuk menjaga privasi.</p>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 bg-emerald-500 text-white rounded-lg flex items-center justify-center mb-4">
                <UserCheck size={20} />
              </div>
              <h3 className="font-bold text-xl text-gray-900 mb-2">Easy to Use</h3>
              <p className="text-sm">Antarmuka intuitif yang mudah digunakan bahkan untuk pengguna pertama kali.</p>
            </div>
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
              <div key={idx} className="relative z-10 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-[#D92323] text-white rounded-full font-extrabold text-2xl flex items-center justify-center mb-4 shadow-lg border-4 border-white">
                  {st.step}
                </div>
                <h3 className="font-bold text-xl text-gray-900">{st.title}</h3>
                <p className="text-sm mt-2 text-gray-500">{st.desc}</p>
              </div>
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

            <div className="bg-[#FAFAFA] p-8 md:p-12 rounded-3xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-center gap-2 mb-6">
                <Upload className="text-[#D92323]" size={24} />
                <h3 className="text-xl font-bold text-gray-900">Upload Gambar Daun Cabai</h3>
              </div>

              {/* Box Drag & Drop */}
              <div className="border-2 border-dashed border-red-300 hover:border-[#D92323] bg-white rounded-2xl p-8 text-center transition-colors cursor-pointer relative">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="w-16 h-16 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload size={32} />
                </div>
                <h4 className="text-xl font-bold text-gray-900">Klik atau drag & drop gambar</h4>
                <p className="text-sm text-gray-400 mt-1">PNG, JPG, JPEG hingga 10MB</p>
                
                {selectedFile && (
                  <div className="mt-4 p-2 bg-green-50 text-green-700 rounded-lg font-medium text-sm">
                    File terpilih: {selectedFile.name}
                  </div>
                )}

                <div className="mt-6 inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-xs font-semibold">
                  <Camera size={16} /> Ambil foto daun cabai Anda atau pilih dari galeri
                </div>
              </div>

              {/* Tombol CTA Utama */}
              <button 
                onClick={async () => {
                  if (!selectedFile) {
                    alert('Silakan pilih gambar terlebih dahulu!');
                    return;
                  }
                  const formData = new FormData();
                  formData.append('file', selectedFile);
                  
                  try {
                    const res = await fetch('http://localhost:5000/predict', {
                      method: 'POST',
                      body: formData
                    });
                    const data = await res.json();
                    alert(`Hasil Prediksi: ${data.prediction || JSON.stringify(data)}`);
                  } catch (err) {
                    alert('Gagal terhubung ke server backend Flask.');
                  }
                }}
                className="w-full mt-6 bg-[#D92323] hover:bg-[#b81d1d] text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg"
              >
                <Sparkles size={20} /> Analisis Kondisi Daun Sekarang
              </button>
            </div>
          </div>
        </section>

      {/* 8. FOOTER */}
      <footer className="bg-[#181C28] text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-gray-800">
            
            {/* Kolom 1 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#D92323] rounded-lg flex items-center justify-center text-white font-bold">
                  ⚡
                </div>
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
                <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#technology" className="hover:text-white transition-colors">Technology</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              </ul>
            </div>

            {/* Kolom 3 */}
            <div>
              <h4 className="text-white font-bold mb-4">TECHNOLOGY</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> TensorFlow</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> Flask</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-[#D92323]" /> Deep Learning</li>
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