import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { Search, MapPin, Clock, ArrowRight, Filter, Calendar } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';

const categories = ['Todos', 'Aventura', 'Relax', 'Cultura', 'Lujo'];

export default function PaquetesPage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');

  useEffect(() => {
    fetchExperiences();
  }, [activeCategory, searchTerm]);

  const fetchExperiences = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('experiencias')
        .select('*')
        .eq('estado', true);
      
      if (activeCategory !== 'Todos') {
        query = query.ilike('categoria', `%${activeCategory}%`);
      }

      if (searchTerm) {
        query = query.ilike('titulo', `%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setExperiences(data || []);
    } catch (error) {
      console.error('Error fetching experiences:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* Header Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Nuestros Paquetes</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explora nuestra selección exclusiva de experiencias diseñadas para crear recuerdos inolvidables.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 mb-12">
            <div className="flex flex-col lg:flex-row gap-6 items-center">
              {/* Search Bar */}
              <div className="relative w-full lg:flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Buscar destino o experiencia..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-[#1DA1D2] outline-none transition-all bg-gray-50/50"
                />
              </div>

              {/* Category Filters */}
              <div className="flex flex-wrap gap-2 justify-center">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-6 py-3 rounded-xl font-medium transition-all ${
                      activeCategory === cat 
                        ? 'bg-[#1DA1D2] text-white shadow-lg shadow-blue-200' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="flex justify-center py-24">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1DA1D2]"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {experiences.map((exp, index) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 group"
                >
                  <a href={`#/experience/${exp.id}`}>
                    <div className="relative h-64 overflow-hidden">
                      <img 
                        src={exp.imagen} 
                        alt={exp.titulo} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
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

          {!loading && experiences.length === 0 && (
            <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
              <p className="text-gray-400 italic">No se encontraron paquetes que coincidan con tu búsqueda.</p>
              <button 
                onClick={() => { setSearchTerm(''); setActiveCategory('Todos'); }}
                className="mt-4 text-[#1DA1D2] font-semibold hover:underline"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}
