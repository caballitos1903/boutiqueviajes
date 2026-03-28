import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Users, Clock, MapPin, Plane, Bed, Coffee, Image as ImageIcon, Info, Map as MapIcon } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';

export default function ExperienceDetailPage() {
  const { id } = useParams();
  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({ nombre: '', email: '', telefono: '', fecha: '', personas: 1 });
  const [activeTab, setActiveTab] = useState('detalles');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchExperience();
  }, [id]);

  const fetchExperience = async () => {
    try {
      const { data, error } = await supabase
        .from('experiencias')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      setExperience(data);
    } catch (error) {
      console.error('Error fetching experience:', error);
      toast.error('No se pudo cargar la experiencia.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('reservas').insert([
        { 
          experiencia_id: id,
          nombre: bookingForm.nombre,
          email: bookingForm.email,
          telefono: bookingForm.telefono,
          fecha: bookingForm.fecha,
          personas: parseInt(bookingForm.personas),
          estado: 'pendiente'
        }
      ]);
      
      if (error) throw error;
      
      toast.success('¡Reserva solicitada con éxito! Te contactaremos para confirmar.');
      setBookingForm({ nombre: '', email: '', telefono: '', fecha: '', personas: 1 });
    } catch (error) {
      console.error('Error submitting booking:', error);
      toast.error('Hubo un error al procesar tu reserva.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (!experience) {
    return <div className="min-h-screen flex items-center justify-center">Experiencia no encontrada.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pb-24 pt-24">
        {/* Header Image */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative h-[60vh] w-full"
        >
          <div className="absolute inset-0 bg-black/40 z-10" />
          {experience.imagen?.match(/\.(mp4|mov|webm)$|video/i) ? (
            <video 
              src={experience.imagen} 
              className="w-full h-full object-cover"
              autoPlay 
              muted 
              loop 
              playsInline
            />
          ) : (
            <img 
              src={experience.imagen} 
              alt={experience.titulo} 
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute top-6 left-6 z-20">
            <a href="#/paquetes" className="flex items-center text-white hover:text-gray-200 transition-colors bg-black/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
              <ArrowLeft className="w-4 h-4 mr-2" /> Volver a paquetes
            </a>
          </div>
          <div className="absolute bottom-0 left-0 w-full z-20 p-8 md:p-16 bg-gradient-to-t from-black/80 to-transparent">
            <div className="container mx-auto max-w-6xl">
              <div className="flex gap-2 mb-4">
                {experience.categoria.split('/').map(cat => (
                  <span key={cat} className="bg-[#1DA1D2] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {cat}
                  </span>
                ))}
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">{experience.titulo}</h1>
              <div className="flex flex-wrap gap-6 text-gray-200">
                <div className="flex items-center text-sm font-medium"><Clock className="w-5 h-5 mr-2 text-[#1DA1D2]" /> {experience.duracion}</div>
                {experience.fecha_salida && (
                  <div className="flex items-center text-sm font-medium"><Calendar className="w-5 h-5 mr-2 text-[#EC4899]" /> Salida: {experience.fecha_salida}</div>
                )}
                <div className="flex items-center text-sm font-medium"><MapPin className="w-5 h-5 mr-2 opacity-70" /> Destino Premium</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="container mx-auto px-6 max-w-6xl -mt-10 relative z-30">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-2 md:p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
              <div className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl border border-gray-50 bg-gray-50/30 group hover:bg-white hover:shadow-md transition-all">
                <Calendar className="w-6 h-6 md:w-8 md:h-8 text-[#1DA1D2] mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-0.5 md:mb-1 whitespace-nowrap">Salida</span>
                <span className="text-[10px] md:text-xs font-extrabold text-gray-900 text-center uppercase line-clamp-1">{experience.fecha_salida || 'Consultar'}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl border border-gray-50 bg-gray-50/30 group hover:bg-white hover:shadow-md transition-all">
                <Clock className="w-6 h-6 md:w-8 md:h-8 text-[#1DA1D2] mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-0.5 md:mb-1 whitespace-nowrap">Duración</span>
                <span className="text-[10px] md:text-xs font-extrabold text-gray-900 text-center uppercase line-clamp-1">{experience.duracion || 'N/A'}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl border border-gray-50 bg-gray-50/30 group hover:bg-white hover:shadow-md transition-all">
                <Plane className="w-6 h-6 md:w-8 md:h-8 text-[#1DA1D2] mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-0.5 md:mb-1 whitespace-nowrap">Vuelos</span>
                <span className="text-[10px] md:text-xs font-extrabold text-gray-900 text-center uppercase line-clamp-1">{experience.transporte || 'Consultar'}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl border border-gray-50 bg-gray-50/30 group hover:bg-white hover:shadow-md transition-all">
                <MapPin className="w-6 h-6 md:w-8 md:h-8 text-[#1DA1D2] mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-0.5 md:mb-1 whitespace-nowrap">Ubicación</span>
                <span className="text-[10px] md:text-xs font-extrabold text-gray-900 text-center uppercase line-clamp-1">{experience.ubicacion || 'N/A'}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl border border-gray-50 bg-gray-50/30 group hover:bg-white hover:shadow-md transition-all">
                <Bed className="w-6 h-6 md:w-8 md:h-8 text-[#1DA1D2] mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-0.5 md:mb-1 whitespace-nowrap">Hotel</span>
                <span className="text-[10px] md:text-xs font-extrabold text-gray-900 text-center uppercase line-clamp-1">{experience.alojamiento || 'Premium'}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl border border-gray-50 bg-gray-50/30 group hover:bg-white hover:shadow-md transition-all">
                <Coffee className="w-6 h-6 md:w-8 md:h-8 text-[#1DA1D2] mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-0.5 md:mb-1 whitespace-nowrap">Régimen</span>
                <span className="text-[10px] md:text-xs font-extrabold text-gray-900 text-center uppercase line-clamp-1">{experience.regimen || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 max-w-6xl mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Tabs Navigation */}
              <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-gray-100 overflow-hidden">
                <button 
                  onClick={() => setActiveTab('detalles')}
                  className={`flex-1 py-3 md:py-4 px-2 md:px-6 rounded-xl font-bold text-[11px] md:text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'detalles' ? 'bg-[#1DA1D2] text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                  <Info className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  DETALLES
                </button>
                <button 
                  onClick={() => setActiveTab('itinerario')}
                  className={`flex-1 py-4 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'itinerario' ? 'bg-[#1DA1D2] text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                  <MapIcon className="w-4 h-4" />
                  ITINERARIO
                </button>
                <button 
                  onClick={() => setActiveTab('fotos')}
                  className={`flex-1 py-4 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'fotos' ? 'bg-[#1DA1D2] text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                  <ImageIcon className="w-4 h-4" />
                  FOTOS
                </button>
              </div>

              {/* Tab Content */}
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-sm border border-gray-100 min-h-[400px]"
              >
                {activeTab === 'detalles' && (
                  <div>
                    <h2 className="text-3xl font-bold mb-8 text-gray-900 border-l-4 border-[#1DA1D2] pl-6 uppercase tracking-tight">Descripción</h2>
                    <p className="text-lg text-gray-600 leading-relaxed whitespace-pre-wrap">
                      {experience.descripcion}
                    </p>
                  </div>
                )}
                {activeTab === 'itinerario' && (
                  <div>
                    <h2 className="text-3xl font-bold mb-8 text-gray-900 border-l-4 border-[#1DA1D2] pl-6 uppercase tracking-tight">El Viaje paso a paso</h2>
                    <div className="space-y-6">
                      {experience.itinerario ? (
                        <p className="text-lg text-gray-600 leading-relaxed whitespace-pre-wrap">{experience.itinerario}</p>
                      ) : (
                        <p className="text-gray-400 italic">Itinerario detallado próximamente disponible.</p>
                      )}
                    </div>
                  </div>
                )}
                {activeTab === 'fotos' && (
                  <div>
                    <h2 className="text-3xl font-bold mb-8 text-gray-900 border-l-4 border-[#1DA1D2] pl-6 uppercase tracking-tight">Galería</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Portada primero */}
                      <div className="group relative aspect-square overflow-hidden rounded-3xl shadow-md cursor-pointer">
                        <img 
                          src={experience.imagen} 
                          alt={experience.titulo} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                        <span className="absolute bottom-4 left-4 text-[8px] font-bold text-white uppercase tracking-widest bg-black/40 backdrop-blur-md px-2 py-1 rounded">Portada</span>
                      </div>
                      
                      {/* Resto de la galería, filtrando si la principal ya está aquí para no repetir */}
                      {experience.imagenes && Array.isArray(experience.imagenes) && experience.imagenes
                        .filter(img => img !== experience.imagen)
                        .map((img, idx) => (
                          <div key={idx} className="group relative aspect-square overflow-hidden rounded-3xl shadow-md cursor-pointer">
                            <img 
                              src={img} 
                              alt={`Gallery ${idx}`} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                            />
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                          </div>
                        ))}
                      
                      {(!experience.imagenes || experience.imagenes.filter(img => img !== experience.imagen).length === 0) && (
                        <div className="bg-gray-50 rounded-3xl flex items-center justify-center text-gray-400 text-sm italic p-8 text-center border-2 border-dashed border-gray-100 min-h-[200px]">
                          Estamos capturando más momentos increíbles de este destino para compartirlos contigo.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Booking Sidebar */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="lg:col-span-1"
            >
              <div className="sticky top-28 bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100">
                <div className="mb-8 pb-8 border-b border-gray-100">
                  <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Precio por persona</span>
                  <div className="text-4xl font-bold text-gray-900 mt-2">
                    ${experience.precio} <span className="text-sm text-gray-400 font-normal uppercase tracking-wider">USD</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-6 text-gray-900">Solicitar Reserva</h3>
                <form onSubmit={handleBookingSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Nombre completo</label>
                    <input 
                      type="text" 
                      required
                      value={bookingForm.nombre}
                      onChange={e => setBookingForm({...bookingForm, nombre: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-[#1DA1D2] outline-none text-gray-900 bg-gray-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Email</label>
                    <input 
                      type="email" 
                      required
                      value={bookingForm.email}
                      onChange={e => setBookingForm({...bookingForm, email: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-[#1DA1D2] outline-none text-gray-900 bg-gray-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Teléfono de contacto</label>
                    <input 
                      type="tel" 
                      required
                      value={bookingForm.telefono}
                      onChange={e => setBookingForm({...bookingForm, telefono: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-[#1DA1D2] outline-none text-gray-900 bg-gray-50/50"
                      placeholder="+54 9 11..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Fecha ideal</label>
                      <input 
                        type="date" 
                        required
                        value={bookingForm.fecha}
                        onChange={e => setBookingForm({...bookingForm, fecha: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-[#1DA1D2] outline-none text-gray-900 bg-gray-50/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Personas</label>
                      <input 
                        type="number" 
                        min="1"
                        required
                        value={bookingForm.personas}
                        onChange={e => setBookingForm({...bookingForm, personas: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-[#1DA1D2] outline-none text-gray-900 bg-gray-50/50"
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 mt-4 shadow-lg shadow-gray-200"
                  >
                    {isSubmitting ? 'Procesando...' : 'Confirmar Solicitud'}
                  </button>
                  <p className="text-[10px] text-center text-gray-400 mt-4 uppercase tracking-wider">
                    No se realizará ningún cargo en este momento.
                  </p>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}