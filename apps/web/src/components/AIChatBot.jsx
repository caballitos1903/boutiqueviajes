import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, MessageSquare, Loader2, User, Globe } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GoogleGenerativeAI } from '@google/generative-ai';

// NOTA: Para producción, la API Key debería venir de una variable de entorno o un Edge Function.
// Como estamos en desarrollo local asistido, usaremos una variable que el usuario puede configurar.
const GEMINI_API_KEY = window.GEMINI_API_KEY || ""; 

export default function AIChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', content: '¡Hola! Soy tu Concierge AI de Tu Boutique de Viajes. ¿En qué puedo ayudarte a planificar hoy?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [knowledge, setKnowledge] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const fetchKnowledge = async () => {
    if (knowledge) return knowledge;
    
    try {
      const [
        { data: exps },
        { data: faqsData },
        { data: nosotrosData },
        { data: configData }
      ] = await Promise.all([
        supabase.from('experiencias').select('*').eq('estado', true),
        supabase.from('faqs').select('*'),
        supabase.from('nosotros').select('*'),
        supabase.from('configuracion').select('*').eq('id', 1).maybeSingle()
      ]);

      const data = {
        experiencias: exps || [],
        preguntas_frecuentes: faqsData || [],
        sobre_nosotros: nosotrosData || [],
        contacto: configData || {}
      };
      
      setKnowledge(data);
      return data;
    } catch (error) {
      console.error('Error fetching knowledge:', error);
      return null;
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const currentKey = (window.GEMINI_API_KEY || "").trim();
    if (!currentKey) {
      setMessages(prev => [...prev, 
        { role: 'user', content: inputValue },
        { role: 'ai', content: 'Lo siento, el sistema de IA requiere una API Key configurada para funcionar. Por favor, asegúrate de haber puesto la Key en index.html.' }
      ]);
      setInputValue('');
      return;
    }

    const userMessage = inputValue;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInputValue('');
    setIsLoading(true);

    try {
      const currentKnowledge = await fetchKnowledge();
      console.log('Knowledge for AI:', currentKnowledge);
      const genAI = new GoogleGenerativeAI(currentKey);

      const systemPrompt = `
        Eres el Concierge Inteligente de "Tu Boutique de Viajes", una agencia de viajes boutique y premium.
        Tu misión es asesorar a los clientes con elegancia, precisión y calidez.
        
        CONOCIMIENTO ACTUALIZADO DEL SITIO:
        - EXPERIENCIAS DISPONIBLES: ${JSON.stringify(currentKnowledge?.experiencias || [])}
        - PREGUNTAS FRECUENTES: ${JSON.stringify(currentKnowledge?.preguntas_frecuentes || [])}
        - SOBRE NOSOTROS / HISTORIA: ${JSON.stringify(currentKnowledge?.sobre_nosotros || [])}
        - CONTACTO Y REDES: ${JSON.stringify(currentKnowledge?.contacto || {})}

        REGLAS DE ORO:
        1. Tu tono debe ser de lujo, sofisticado pero cercano.
        2. Siempre usa los datos reales arriba proporcionados (precios en USD, duraciones, fechas de salida).
        3. Si te preguntan por algo que no está en la base de datos, di que no tienes esa información específica pero invita a contactar con un Travel Designer por WhatsApp.
        4. No inventes destinos que no estén en la lista de experiencias.
        5. Habla siempre en español.
      `;

      // Enviamos todo como un solo Prompt de Generación para mayor compatibilidad
      const prompt = `
        ${systemPrompt}
        
        Historial de chat previo:
        ${messages.slice(1).map(m => `${m.role === 'ai' ? 'Asistente: ' : 'Usuario: '}${m.content}`).join('\n')}
        
        Pregunta actual del usuario: ${userMessage}
      `;

      // Descubrimiento dinámico de modelos (para evitar 404 y asegurar compatibilidad)
      let modelsToTry = ["gemini-1.5-flash", "gemini-pro"];
      try {
        const diagResp = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${currentKey}`);
        const diagData = await diagResp.json();
        if (diagData.models) {
          const compatibleModels = diagData.models
            .filter(m => m.supportedGenerationMethods.includes('generateContent'))
            .map(m => m.name.replace('models/', ''));
          
          if (compatibleModels.length > 0) {
            modelsToTry = [...new Set([...compatibleModels, ...modelsToTry])];
          }
        }
      } catch (diagErr) {
        // Fallback silencioso a modelos estándar
      }

      let responseText = "";
      let lastErrData = null;

      for (const modelName of modelsToTry) {
        try {
          const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/${modelName}:generateContent?key=${currentKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }]
            })
          });

          const resData = await response.json();
          if (resData.candidates?.[0]?.content?.parts?.[0]?.text) {
            responseText = resData.candidates[0].content.parts[0].text;
            break; 
          } else {
            lastErrData = resData;
          }
        } catch (e) {
          lastErrData = e;
        }
      }

      if (!responseText) {
        throw new Error(lastErrData?.error?.message || "No se pudo obtener respuesta de la IA.");
      }

      setMessages(prev => [...prev, { role: 'ai', content: responseText }]);
    } catch (error) {
      console.error('AI_ERROR_FINAL:', error);
      let errorMsg = `Error AI: ${error.message || 'Error de conexión'}.`;
      setMessages(prev => [...prev, { role: 'ai', content: errorMsg }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-[60] font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-[calc(100vw-32px)] md:w-[400px] h-[500px] md:h-[550px] bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-brand rounded-full flex items-center justify-center shadow-lg shadow-primary/20">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-sm font-bold tracking-tight">Concierge Premium</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-white/60 text-[10px] font-medium uppercase tracking-widest">IA Activa</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-gray-50/50"
            >
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: m.role === 'ai' ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${m.role === 'ai' ? 'justify-start' : 'justify-end'}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                      m.role === 'ai' ? 'bg-[#1DA1D2] text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {m.role === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                      m.role === 'ai' 
                      ? 'bg-white text-gray-800 rounded-tl-none shadow-sm border border-gray-100' 
                      : 'bg-gray-900 text-white rounded-tr-none'
                    }`}>
                      {m.content}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2 items-center bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                    <Loader2 className="w-4 h-4 text-[#1DA1D2] animate-spin" />
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Analizando datos...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-2 items-center">
              <input 
                type="text" 
                placeholder="Pregúntame sobre cualquier destino..." 
                className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#1DA1D2] transition-all outline-none"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
              />
              <button 
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="w-11 h-11 bg-gray-900 text-white rounded-xl flex items-center justify-center hover:bg-black transition-all disabled:opacity-50 disabled:scale-95 group"
              >
                <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 md:w-16 md:h-16 bg-gray-900 rounded-full flex items-center justify-center shadow-2xl group relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-brand opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        {isOpen ? (
          <X className="w-6 h-6 text-white relative z-10" />
        ) : (
          <div className="relative">
             <MessageSquare className="w-6 h-6 text-white z-10" />
             <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#EC4899] rounded-full border-2 border-gray-900 animate-pulse" />
          </div>
        )}
      </motion.button>
    </div>
  );
}
