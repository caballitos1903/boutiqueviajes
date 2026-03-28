import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, HelpCircle } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import { supabase } from '../lib/supabase';

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const { data, error } = await supabase
          .from('faqs')
          .select('*')
          .order('orden', { ascending: true });
        
        if (error) throw error;
        setFaqs(data || []);
      } catch (err) {
        console.error('Error fetching faqs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="text-center mb-16">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <HelpCircle className="w-8 h-8 text-[#1DA1D2]" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Preguntas Frecuentes</h1>
            <p className="text-gray-600">Resolvimos las dudas más comunes para que solo te preocupes por disfrutar.</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1DA1D2]"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div 
                  key={faq.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-bold text-gray-900">{faq.pregunta}</span>
                    {openIndex === index ? (
                      <Minus className="w-5 h-5 text-[#1DA1D2]" />
                    ) : (
                      <Plus className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  
                  <AnimatePresence>
                    {openIndex === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-8 pb-6 text-gray-600 leading-relaxed border-t border-gray-50 pt-4">
                          {faq.respuesta}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              {faqs.length === 0 && <p className="text-center text-gray-400 italic">No hay preguntas registradas aún.</p>}
            </div>
          )}

          <div className="mt-16 bg-[#1DA1D2] rounded-[2.5rem] p-12 text-center text-white shadow-xl shadow-blue-200">
            <h2 className="text-2xl font-bold mb-4">¿Aún tienes dudas?</h2>
            <p className="opacity-90 mb-8">Nuestro equipo está listo para ayudarte en lo que necesites.</p>
            <a 
              href="#/contacto"
              className="inline-block bg-white text-[#1DA1D2] font-bold px-8 py-4 rounded-2xl hover:bg-gray-100 transition-colors"
            >
              Contactar Soporte
            </a>
          </div>
        </div>
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
}
