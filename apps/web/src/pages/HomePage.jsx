import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { MapPin, Clock, ArrowRight, Send, Plane, Shield, Heart, Mail, Phone, MessageSquare, Users as UsersIcon, Search, Calendar, ArrowLeftRight, Instagram, Facebook } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';

const categories = ['Todos', 'Aventura', 'Relax', 'Cultura', 'Lujo'];

const features = [
  {
    icon: MapPin,
    title: 'Destinos Exclusivos',
    description: 'Acceso a lugares únicos y experiencias que no encontrarás en guías turísticas tradicionales.'
  },
  {
    icon: Plane,
    title: 'Vuelos Incluidos',
    description: 'Gestionamos todos tus traslados aéreos con las mejores aerolíneas y tarifas preferenciales.'
  },
  {
    icon: Shield,
    title: 'Seguridad Total',
    description: 'Viaja con tranquilidad gracias a nuestra asistencia 24/7 y seguros de cobertura amplia.'
  },
  {
    icon: Heart,
    title: 'Atención Personalizada',
    description: 'Un Travel Designer dedicado a ti antes, durante y después de tu aventura.'
  }
];

export default function HomePage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [contactForm, setContactForm] = useState({ nombre: '', email: '', telefono: '', mensaje: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams, setSearchParams] = useState({
    destino: '',
    fecha: '',
    viajeros: '2'
  });
  const [socialConfig, setSocialConfig] = useState({ instagram_url: 'https://instagram.com', facebook_url: 'https://facebook.com' });
  const [instagramPosts, setInstagramPosts] = useState([]);

  useEffect(() => {
    fetchConfig();
  }, []);

  useEffect(() => {
    fetchExperiences();
  }, [activeCategory]);

  const fetchConfig = async () => {
    try {
      const { data: configData } = await supabase.from('configuracion').select('*').eq('id', 1).single();
      if (configData) setSocialConfig(configData);

      const { data: postsData } = await supabase.from('instagram_posts').select('*').order('orden', { ascending: true });
      if (postsData) setInstagramPosts(postsData);
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const fetchExperiences = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('experiencias')
        .select('id, titulo, descripcion, precio, duracion, categoria, imagen, estado')
        .eq('estado', true);
      
      if (activeCategory !== 'Todos') {
        query = query.ilike('categoria', `%${activeCategory}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setExperiences(data || []);
    } catch (error) {
      console.error('Error fetching experiences:', error);
      toast.error('Error al cargar las experiencias.');
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('mensajes').insert([
        { ...contactForm, leido: false }
      ]);
      if (error) throw error;
      toast.success('Mensaje enviado con éxito. Te contactaremos pronto.');
      setContactForm({ nombre: '', email: '', telefono: '', mensaje: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Hubo un error al enviar tu mensaje.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = () => {
    // Si hay destino, intentamos filtrar
    if (searchParams.destino) {
      setActiveCategory('Todos'); // Reset category to see results
    }
    document.getElementById('experiencias').scrollIntoView({ behavior: 'smooth' });
    toast.success('Buscando las mejores experiencias para ti...');
  };

  const filteredExperiences = experiences.filter(exp => {
    const matchesCategory = activeCategory === 'Todos' || exp.categoria.includes(activeCategory);
    const matchesDestino = !searchParams.destino || 
      exp.titulo.toLowerCase().includes(searchParams.destino.toLowerCase()) ||
      exp.categoria.toLowerCase().includes(searchParams.destino.toLowerCase()) ||
      exp.descripcion.toLowerCase().includes(searchParams.destino.toLowerCase());
    
    return matchesCategory && matchesDestino;
  });

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-24">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background z-10" />
          <img 
            src="https://images.unsplash.com/photo-1654259825163-e37aabd637f1" 
            alt="Airplane Window View" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="relative z-20 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="mb-8"
            >
              <img src="/logo.png" alt="Logo" className="h-32 mx-auto drop-shadow-2xl" />
            </motion.div>
            <span className="inline-block py-1.5 px-4 rounded-full bg-gradient-brand text-white text-[10px] font-bold tracking-[0.2em] mb-6 uppercase shadow-lg shadow-primary/20">
              DISEÑANDO EXPERIENCIAS
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight" style={{ letterSpacing: '-0.02em' }}>
              Descubre el Mundo<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1DA1D2] to-[#EC4899]">
                A Tu Manera
              </span>
            </h1>
            <p className="text-xl text-gray-200 mb-10 max-w-2xl mx-auto font-light">
              Diseñamos experiencias premium a medida para almas curiosas. Descubre destinos extraordinarios con un nivel de detalle sin precedentes.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setSearchParams({...searchParams, destino: ''}); // Clear search when category changes
                    document.getElementById('experiencias').scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`px-6 py-3 rounded-full font-semibold transition-all duration-500 border ${
                    activeCategory === cat 
                      ? 'bg-white text-gray-900 shadow-xl shadow-white/10 scale-105 border-white' 
                      : 'bg-primary/10 backdrop-blur-md text-white border-primary/30 hover:bg-primary/20 hover:border-primary/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Bar - Corporate Design (Booking/Skyscanner Style) */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-16 max-w-[1100px] mx-auto"
            >
              <div className="bg-white p-4 md:p-2 rounded-[2rem] md:rounded-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] flex flex-col md:flex-row items-center gap-2 md:gap-0 border border-white/10 group">
                


                {/* Destino */}
                <div className="flex-1 w-full px-6 md:px-8 py-3 rounded-2xl md:rounded-full hover:bg-gray-50 transition-all duration-300 group/item text-left">
                  <label className="text-gray-950 font-extrabold text-[11px] md:text-[13px] block mb-0.5 uppercase tracking-wider opacity-60">Destino</label>
                  <input 
                    type="text" 
                    placeholder="Probá buscando 'Europa' o 'Caribe'" 
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-[14px] md:text-[13px] font-bold text-gray-700 placeholder:italic placeholder:text-gray-300"
                    value={searchParams.destino}
                    onChange={e => setSearchParams({...searchParams, destino: e.target.value})}
                  />
                </div>

                <div className="hidden md:block w-px h-10 bg-gray-100 mx-2" />

                {/* Fecha */}
                <div className="flex-[0.8] w-full px-6 md:px-8 py-3 rounded-2xl md:rounded-full hover:bg-gray-50 transition-all duration-300 group/item text-left">
                  <label className="text-gray-950 font-extrabold text-[11px] md:text-[13px] block mb-0.5 uppercase tracking-wider opacity-60">Fecha de ida</label>
                  <input 
                    type="month" 
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-[14px] md:text-[13px] font-bold text-gray-500 cursor-pointer italic"
                    value={searchParams.fecha}
                    onChange={e => setSearchParams({...searchParams, fecha: e.target.value})}
                  />
                </div>

                <div className="hidden md:block w-px h-10 bg-gray-100 mx-2" />

                {/* Pasajeros */}
                <div className="flex-[0.8] w-full px-6 md:px-8 py-3 rounded-2xl md:rounded-full hover:bg-gray-50 transition-all duration-300 group/item text-left">
                  <label className="text-gray-950 font-extrabold text-[11px] md:text-[13px] block mb-0.5 uppercase tracking-wider opacity-60">Pasajeros, clase</label>
                  <select 
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-[14px] md:text-[13px] font-bold text-gray-500 italic appearance-none cursor-pointer"
                    value={searchParams.viajeros}
                    onChange={e => setSearchParams({...searchParams, viajeros: e.target.value})}
                  >
                    <option value="1">1 pasajero, Económica</option>
                    <option value="2">2 pasajeros, Económica</option>
                    <option value="3">3 pasajeros, Económica</option>
                    <option value="4+">4+ pasajeros, Económica</option>
                  </select>
                </div>

                {/* Botón Buscar */}
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSearch}
                  className="w-full md:w-auto bg-[#1DA1D2] text-white px-12 py-5 rounded-2xl md:rounded-full font-bold text-lg md:text-base hover:bg-[#1589b5] transition-all shrink-0 md:ml-2 shadow-lg shadow-[#1DA1D2]/20"
                >
                  Buscar
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50/50 relative z-20 -mt-8">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="feature-card flex flex-col items-center text-center"
                >
                  <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                    <Icon className="w-7 h-7 feature-icon" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 feature-title">{feature.title}</h3>
                  <p className="text-sm leading-relaxed feature-text">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Experience Feed */}
      <section id="experiencias" className="py-24 relative">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#1DA1D2]/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#EC4899]/10 rounded-full blur-3xl -z-10" />

        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold mb-4 text-gray-900">Experiencias Exclusivas</h2>
              <p className="text-gray-500 text-lg">Seleccionadas cuidadosamente para ti.</p>
            </div>
            <a href="#/paquetes" className="hidden sm:flex items-center text-[#1DA1D2] font-bold gap-2 hover:underline">
              Ver todos los paquetes <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {loading ? (
            <div className="flex justify-center py-24">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1DA1D2]"></div>
            </div>
          ) : filteredExperiences.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
               <p className="text-gray-400 italic">No se encontraron experiencias que coincidan con tu búsqueda.</p>
               <button 
                onClick={() => { setSearchParams({destino:'', fecha:'', viajeros:'2'}); setActiveCategory('Todos'); }}
                className="mt-4 text-[#1DA1D2] font-bold hover:underline"
               >
                 Ver todos los paquetes
               </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredExperiences.map((exp, index) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 group"
                >
                  <a href={`#/experience/${exp.id}`}>
                    <div className="relative h-64 overflow-hidden">
                      {exp.imagen?.match(/\.(mp4|mov|webm)$|video/i) ? (
                        <video 
                          src={exp.imagen} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          autoPlay 
                          muted 
                          loop 
                          playsInline
                        />
                      ) : (
                        <img 
                          src={exp.imagen} 
                          alt={exp.titulo} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      )}
                      <div className="absolute top-4 left-4">
                        <span className="bg-white/90 backdrop-blur-md text-gray-900 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                          {exp.categoria.split('/')[0]}
                        </span>
                      </div>
                      <div className="absolute bottom-4 right-4 bg-gray-900/80 backdrop-blur-md text-white px-4 py-2 rounded-2xl font-bold">
                        ${exp.precio} <span className="text-[10px] font-normal opacity-70">USD</span>
                      </div>
                    </div>
                    <div className="p-8">
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#1DA1D2] transition-colors">{exp.titulo}</h3>
                      <p className="text-gray-500 text-sm line-clamp-2 mb-6 leading-relaxed">
                        {exp.descripcion}
                      </p>
                      <div className="flex flex-col gap-2 pt-6 border-t border-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                              <Clock className="w-3 h-3 mr-1.5 text-[#1DA1D2]" />
                              {exp.duracion}
                            </div>
                            {exp.fecha_salida && (
                              <div className="flex items-center text-gray-500 text-[10px] font-bold uppercase tracking-wider">
                                <Calendar className="w-3 h-3 mr-1.5 text-[#EC4899]" />
                                Salida: {exp.fecha_salida}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center text-[#1DA1D2] text-xs font-bold uppercase tracking-wider group/btn">
                            Ver detalles
                            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover/btn:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-gray-50 relative overflow-hidden">
        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-sm border border-gray-100">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-6 text-gray-900 leading-tight">Comienza tu <br/><span className="text-[#1DA1D2]">viaje hoy</span></h2>
                <p className="text-lg text-gray-600 mb-8">
                  Déjanos tus datos y un Travel Designer se pondrá en contacto contigo para planificar tu próxima aventura.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-3 text-[#1DA1D2]" />
                    Buenos Aires, Argentina
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Send className="w-5 h-5 mr-3 text-[#EC4899]" />
                    info@bargentina.com.ar
                  </div>
                </div>
              </div>
              
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="relative group">
                  <UsersIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#1DA1D2] transition-colors" />
                  <input 
                    type="text" 
                    required
                    value={contactForm.nombre}
                    onChange={e => setContactForm({...contactForm, nombre: e.target.value})}
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none focus:ring-2 focus:ring-[#1DA1D2] focus:bg-white text-gray-900 transition-all shadow-sm"
                    placeholder="Nombre completo"
                  />
                </div>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#1DA1D2] transition-colors" />
                  <input 
                    type="email" 
                    required
                    value={contactForm.email}
                    onChange={e => setContactForm({...contactForm, email: e.target.value})}
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none focus:ring-2 focus:ring-[#1DA1D2] focus:bg-white text-gray-900 transition-all shadow-sm"
                    placeholder="Correo electrónico"
                  />
                </div>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#1DA1D2] transition-colors" />
                  <input 
                    type="tel" 
                    required
                    value={contactForm.telefono}
                    onChange={e => setContactForm({...contactForm, telefono: e.target.value})}
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none focus:ring-2 focus:ring-[#1DA1D2] focus:bg-white text-gray-900 transition-all shadow-sm"
                    placeholder="Teléfono de contacto"
                  />
                </div>
                <div className="relative group">
                  <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-gray-400 group-focus-within:text-[#1DA1D2] transition-colors" />
                  <textarea 
                    required
                    rows="3"
                    value={contactForm.mensaje}
                    onChange={e => setContactForm({...contactForm, mensaje: e.target.value})}
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none focus:ring-2 focus:ring-[#1DA1D2] focus:bg-white text-gray-900 transition-all shadow-sm resize-none"
                    placeholder="¿A dónde quieres ir?"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-gray-900 text-white font-bold py-5 rounded-2xl hover:bg-gray-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-black/10 group active:scale-[0.98]"
                >
                  <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="py-20 bg-white relative overflow-hidden border-t border-gray-100">
        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[#1DA1D2] to-[#6366F1] pt-4 pb-2 leading-tight">
              ¡Seguinos en nuestras redes!
            </h2>
            <div className="w-24 h-1.5 bg-gradient-to-r from-[#1DA1D2] to-[#6366F1] mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-5xl capitalize mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] py-3 leading-tight" style={{ fontFamily: 'cursive' }}>
                Instagram
              </h3>
              {instagramPosts.length > 0 ? (
                <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory no-scrollbar">
                  {instagramPosts.map((post) => (
                    <div key={post.id || post.post_url} className="w-full md:min-w-[400px] snap-center shrink-0 flex justify-center">
                      <iframe 
                        src={post.post_url.replace(/\/$/, '') + '/embed'}
                        width="400" 
                        height="650" 
                        frameBorder="0" 
                        scrolling="no" 
                        allowtransparency="true" 
                        className="max-w-full rounded-xl shadow-sm border border-gray-100 bg-white pointer-events-auto"
                      ></iframe>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex justify-center items-center h-[650px] bg-gray-50 rounded-xl border border-gray-100 text-gray-400">
                  <p>No hay posts configurados.</p>
                </div>
              )}
            </div>
            
            <div>
              <h3 className="text-3xl font-extrabold text-[#1877F2] text-center mb-8 lowercase tracking-tight flex items-center justify-center gap-1 py-3 leading-tight">
                facebook
              </h3>
              <div className="flex justify-center">
                <iframe 
                  src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(socialConfig?.facebook_url || 'https://www.facebook.com/facebook')}&tabs=timeline&width=400&height=650&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`} 
                  width="400" 
                  height="650" 
                  style={{ border: 'none', overflow: 'hidden' }} 
                  scrolling="no" 
                  frameBorder="0" 
                  allowFullScreen={true} 
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  className="bg-white rounded-xl shadow-sm border border-gray-100"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}