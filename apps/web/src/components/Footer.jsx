import React, { useState, useEffect } from 'react';
import { Instagram, Facebook, Mail, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Footer() {
  const [socialConfig, setSocialConfig] = useState({ instagram_url: '', facebook_url: '', whatsapp_number: '' });

  useEffect(() => {
    fetchSocialConfig();
  }, []);

  const fetchSocialConfig = async () => {
    try {
      const { data } = await supabase.from('configuracion').select('*').eq('id', 1).single();
      if (data) setSocialConfig(data);
    } catch (error) {
      console.error('Error fetching social config in footer:', error);
    }
  };

  return (
    <footer className="bg-white text-gray-500 py-16 border-t border-gray-100">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand & Socials */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <img src="/footer-logo.png" className="h-32 w-auto object-contain" alt="Logo" />
            </div>
            <p className="text-sm leading-relaxed mb-6 text-gray-600">
              Diseñando experiencias exclusivas y recuerdos inolvidables por todo el mundo.
            </p>
            <div className="flex gap-4">
              <a href={socialConfig.instagram_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-[#E4405F] hover:text-white transition-all text-gray-600">
                <Instagram className="w-5 h-5" />
              </a>
              <a href={socialConfig.facebook_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-[#1877F2] hover:text-white transition-all text-gray-600">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Offices */}
          <div>
            <h3 className="text-gray-900 font-bold text-lg mb-6 tracking-wide underline decoration-[#1DA1D2] decoration-2 underline-offset-8">Oficinas</h3>
            <div className="space-y-4">
              <div className="flex flex-col">
                <span className="text-gray-400 font-bold text-sm mb-1 uppercase tracking-widest text-xs opacity-80">Casa Central</span>
                <p className="text-sm text-gray-700">
                  {socialConfig.direccion || 'Necochea Golf Club 3055, Tortuguitas, Buenos Aires'}
                </p>
              </div>
              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:text-blue-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {socialConfig.email_contacto || 'info@bargentina.com.ar'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-gray-900 font-bold text-lg mb-6 tracking-wide underline decoration-[#1DA1D2] decoration-2 underline-offset-8">Navegación</h3>
            <ul className="space-y-3 text-sm">
              <li><a href="#/" className="hover:text-[#1DA1D2] transition-colors">Inicio</a></li>
              <li><a href="#/paquetes" className="hover:text-[#1DA1D2] transition-colors">Paquetes</a></li>
              <li><a href="#/nosotros" className="hover:text-[#1DA1D2] transition-colors">Nosotros</a></li>
              <li><a href="#/preguntas-frecuentes" className="hover:text-[#1DA1D2] transition-colors">Preguntas Frecuentes</a></li>
              <li><a href="#/contacto" className="hover:text-[#1DA1D2] transition-colors">Contacto</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <p>© 2026 Tu Boutique de Viajes by Servicios BArgentina EVyT. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Términos de Servicio</span>
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Política de Privacidad</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
