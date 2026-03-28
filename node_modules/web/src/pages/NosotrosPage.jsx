import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Heart, Globe, Award } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import { supabase } from '../lib/supabase';

export default function NosotrosPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: nosotrosData, error } = await supabase
          .from('nosotros')
          .select('*')
          .eq('id', 1)
          .single();
        
        if (error) throw error;
        setData({
          ...nosotrosData,
          metricas: typeof nosotrosData.metricas === 'string' ? JSON.parse(nosotrosData.metricas) : (nosotrosData.metricas || [])
        });
      } catch (err) {
        console.error('Error fetching nosotros:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1DA1D2]"></div>
    </div>
  );

  const nosotros = data || {
    titulo: 'Nuestra Historia',
    subtitulo: 'Más que una agencia, somos tus diseñadores de sueños.',
    descripcion: 'En Tu Boutique de Viajes, creemos que viajar es mucho más que desplazarse de un lugar a otro. Es una oportunidad para conectar con diferentes culturas, desafiar tus límites y crear recuerdos que durarán toda la vida.',
    mision: 'Brindar experiencias de viaje personalizadas y exclusivas.',
    vision: 'Ser la agencia boutique líder en el mercado.',
    imagen_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop',
    metricas: [
      { label: 'Años de experiencia', value: '10+' },
      { label: 'Viajeros felices', value: '5000+' }
    ]
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <main className="pt-24">
        {/* Story Section */}
        <section className="py-24 overflow-hidden">
          <div className="container mx-auto px-6 max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-8"
              >
                <span className="text-[#1DA1D2] font-bold tracking-[0.2em] text-xs uppercase">{nosotros.titulo}</span>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  {nosotros.subtitulo}
                </h1>
                <p className="text-lg text-gray-600 leading-relaxed">
                  {nosotros.descripcion}
                </p>
                <div className="grid grid-cols-2 gap-8 pt-4">
                  {nosotros.metricas?.map((m, i) => (
                    <div key={i}>
                      <div className="text-4xl font-bold text-[#1DA1D2]">{m.value}</div>
                      <div className="text-sm text-gray-500 font-medium">{m.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl bg-gray-100">
                  {nosotros.imagen_url?.match(/\.(mp4|mov|webm)$|video/i) ? (
                    <video 
                      src={nosotros.imagen_url} 
                      className="w-full h-full object-cover"
                      autoPlay 
                      muted 
                      loop 
                      playsInline
                    />
                  ) : (
                    <img 
                      src={nosotros.imagen_url || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop'} 
                      alt="Nosotros" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop';
                      }}
                    />
                  )}
                </div>
                <div className="absolute -bottom-8 -left-8 bg-white p-8 rounded-3xl shadow-xl border border-gray-100 hidden md:block">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                      <Award className="text-[#1DA1D2] w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">Calidad Boutique</div>
                      <div className="text-sm text-gray-500 text-xs">Excelencia garantizada</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Misión y Visión Section */}
        {(nosotros.mision || nosotros.vision) && (
          <section className="py-24 bg-gray-50">
            <div className="container mx-auto px-6 max-w-7xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {nosotros.mision && (
                  <div className="bg-white p-12 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-4">
                      <span className="w-10 h-1 border-b-4 border-[#1DA1D2]"></span> Misión
                    </h3>
                    <p className="text-gray-600 leading-relaxed text-lg italic">"{nosotros.mision}"</p>
                  </div>
                )}
                {nosotros.vision && (
                  <div className="bg-white p-12 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-4">
                      <span className="w-10 h-1 border-b-4 border-[#EC4899]"></span> Visión
                    </h3>
                    <p className="text-gray-600 leading-relaxed text-lg italic">"{nosotros.vision}"</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}
