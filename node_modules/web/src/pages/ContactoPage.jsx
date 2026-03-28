import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { Mail, Phone, MapPin, Send, MessageSquare, Calendar, Plane, Users as UsersIcon } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';

export default function ContactoPage() {
  const [form, setForm] = useState({ 
    nombre: '', 
    email: '', 
    telefono: '',
    destino: '',
    fecha_inicio: '',
    fecha_fin: '',
    pasajeros: 1,
    mensaje: '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contactInfo, setContactInfo] = useState(null);

  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const { data, error } = await supabase.from('configuracion').select('*').eq('id', 1).single();
        if (error) throw error;
        setContactInfo(data);
      } catch (err) {
        console.error('Error fetching contact info:', err);
      }
    };
    fetchContactInfo();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('mensajes').insert([
        { ...form, leido: false }
      ]);
      if (error) throw error;
      toast.success('Solicitud enviada con éxito. Un Travel Designer te contactará pronto.');
      setForm({ 
        nombre: '', 
        email: '', 
        telefono: '',
        destino: '',
        fecha_inicio: '',
        fecha_fin: '',
        pasajeros: 1,
        mensaje: '' 
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Hubo un error al enviar tu solicitud.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <main className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Estamos aquí para <br/>
                <span className="text-[#1DA1D2]">escuchar tus ideas.</span>
              </h1>
              <p className="text-lg text-gray-600 mb-12 max-w-lg">
                ¿Tienes un destino en mente o necesitas asesoramiento? Cuéntanos tus planes y diseñaremos el viaje perfecto para ti.
              </p>

              <div className="space-y-8">
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                    <Mail className="text-[#1DA1D2] w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1 leading-none text-lg">Email</h3>
                    <p className="text-gray-500">{contactInfo?.email_contacto || 'info@bargentina.com.ar'}</p>
                  </div>
                </div>
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center shrink-0">
                    <MapPin className="text-[#EC4899] w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1 leading-none text-lg">Oficina Central</h3>
                    <p className="text-gray-500">{contactInfo?.direccion || 'Necochea Golf Club 3055, Tortuguitas, Buenos Aires'}</p>
                  </div>
                </div>
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center shrink-0">
                    <MessageSquare className="text-[#25D366] w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1 leading-none text-lg">WhatsApp</h3>
                    <p className="text-gray-500">{contactInfo?.whatsapp_number ? `+${contactInfo.whatsapp_number}` : 'Respuesta inmediata en horario comercial'}</p>
                  </div>
                </div>
              </div>

              {contactInfo?.google_maps_url && (
                <div className="mt-12 rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm aspect-video">
                  <iframe 
                    src={contactInfo.google_maps_url}
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }} 
                    allowFullScreen="" 
                    loading="lazy"
                  ></iframe>
                </div>
              )}
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-gray-50 p-8 md:p-12 rounded-[3.5rem] shadow-sm border border-gray-100"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Nombre completo</label>
                    <input 
                      type="text" 
                      required
                      value={form.nombre}
                      onChange={e => setForm({...form, nombre: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm"
                      placeholder="Tu nombre aquí..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Teléfono de contacto</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="tel" 
                        required
                        value={form.telefono}
                        onChange={e => setForm({...form, telefono: e.target.value})}
                        className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm"
                        placeholder="+54 9 11..."
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Correo electrónico</label>
                  <input 
                    type="email" 
                    required
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm"
                    placeholder="email@ejemplo.com"
                  />
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Plane className="w-4 h-4 text-[#1DA1D2]" /> Detalles del Viaje (Opcional)
                  </h4>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Destino a consultar</label>
                      <input 
                        type="text" 
                        value={form.destino}
                        onChange={e => setForm({...form, destino: e.target.value})}
                        className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm"
                        placeholder="Ej: Maldivas, Japón, Europa..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Desde</label>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input 
                            type="date" 
                            value={form.fecha_inicio}
                            onChange={e => setForm({...form, fecha_inicio: e.target.value})}
                            className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Hasta</label>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input 
                            type="date" 
                            value={form.fecha_fin}
                            onChange={e => setForm({...form, fecha_fin: e.target.value})}
                            className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Cantidad de pasajeros</label>
                      <div className="relative">
                        <UsersIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                          type="number" 
                          min="1"
                          value={form.pasajeros}
                          onChange={e => setForm({...form, pasajeros: parseInt(e.target.value)})}
                          className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">¿Algo más que nos quieras contar?</label>
                  <textarea 
                    rows="4"
                    value={form.mensaje}
                    onChange={e => setForm({...form, mensaje: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all text-gray-900 shadow-sm resize-none"
                    placeholder="Contanos tus intereses, presupuesto, o cualquier detalle..."
                  />
                </div>
                
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-gray-900 text-white font-bold py-5 rounded-2xl hover:bg-gray-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-black/10"
                >
                  <Send className="w-5 h-5" />
                  {isSubmitting ? 'Enviando...' : 'Enviar Solicitud'}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}
