import React, { useState, useEffect } from 'react';
import { supabase, seedDatabase } from '../lib/supabase';
import { toast } from 'sonner';
import { LayoutDashboard, Map, CalendarCheck, MessageSquare, Plus, Edit2, Trash2, Check, Database, Image as ImageIcon, Users as UsersIcon, HelpCircle, Globe, Mail, Phone, Plane, Calendar, Upload, Film, FileVideo, Loader2, Star } from 'lucide-react';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ exp: 0, res: 0, msg: 0 });
  
  const [experiences, setExperiences] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  // Form states
  const [showExpForm, setShowExpForm] = useState(false);
  const [editingExp, setEditingExp] = useState(null);
  const [expForm, setExpForm] = useState({
    titulo: '', 
    descripcion: '', 
    precio: '', 
    duracion: '', 
    categoria: '', 
    imagen: '', 
    estado: true, 
    fecha_salida: '',
    transporte: '',
    ubicacion: '',
    alojamiento: '',
    regimen: '',
    itinerario: '',
    imagenes: []
  });

  const [socialConfig, setSocialConfig] = useState({
    instagram_url: '', facebook_url: '', whatsapp_number: '', direccion: '', email_contacto: '', google_maps_url: ''
  });
  const [instagramPosts, setInstagramPosts] = useState([]);
  const [nosotros, setNosotros] = useState({
    titulo: '', subtitulo: '', descripcion: '', mision: '', vision: '', imagen_url: '', metricas: []
  });
  const [faqs, setFaqs] = useState([]);
  const [savingSocial, setSavingSocial] = useState(false);
  const [savingNosotros, setSavingNosotros] = useState(false);
  const [isAddingPost, setIsAddingPost] = useState(false);
  const [showFaqForm, setShowFaqForm] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [faqForm, setFaqForm] = useState({ pregunta: '', respuesta: '', orden: 0 });
  const [postForm, setPostForm] = useState({ imagen_url: '', post_url: '', media_type: 'image' });
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch counts
      const { count: expCount } = await supabase.from('experiencias').select('*', { count: 'exact', head: true });
      const { count: resCount } = await supabase.from('reservas').select('*', { count: 'exact', head: true });
      const { count: msgCount } = await supabase.from('mensajes').select('*', { count: 'exact', head: true });
      
      setStats({ exp: expCount || 0, res: resCount || 0, msg: msgCount || 0 });

      // Fetch lists
      const { data: expData } = await supabase.from('experiencias').select('*').order('id', { ascending: false });
      const { data: resData } = await supabase.from('reservas').select('*, experiencias(titulo)').order('created_at', { ascending: false });
      const { data: msgData } = await supabase.from('mensajes').select('*').order('created_at', { ascending: false });
      const { data: socialData } = await supabase.from('configuracion').select('*').eq('id', 1).single();
      const { data: postsData } = await supabase.from('instagram_posts').select('*').order('orden', { ascending: true });
      const { data: nosotrosData } = await supabase.from('nosotros').select('*').eq('id', 1).single();
      const { data: faqsData } = await supabase.from('faqs').select('*').order('orden', { ascending: true });

      setExperiences(expData || []);
      setReservations(resData || []);
      setMessages(msgData || []);
      setInstagramPosts(postsData || []);
      setFaqs(faqsData || []);
      
      if (nosotrosData) {
        setNosotros({
          ...nosotrosData,
          metricas: typeof nosotrosData.metricas === 'string' ? JSON.parse(nosotrosData.metricas) : (nosotrosData.metricas || [])
        });
      }

      if (socialData) {
        setSocialConfig({
          instagram_url: socialData.instagram_url || '',
          facebook_url: socialData.facebook_url || '',
          whatsapp_number: socialData.whatsapp_number || '',
          direccion: socialData.direccion || '',
          email_contacto: socialData.email_contacto || '',
          google_maps_url: socialData.google_maps_url || ''
        });
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Error al cargar datos. ¿Están creadas las tablas en Supabase?');
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    const result = await seedDatabase();
    if (result.success) {
      toast.success(result.message);
      fetchData();
    } else {
      toast.error('Error al inicializar: ' + result.message);
    }
    setIsSeeding(false);
  };
  
  const handleFileUpload = async (file, bucket = 'media') => {
    if (!file) return null;
    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Error al subir el archivo. ¿Está creado el bucket en Supabase?');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  // --- Experiencias CRUD ---
  const handleExpSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingExp) {
        const { error } = await supabase.from('experiencias').update(expForm).eq('id', editingExp.id);
        if (error) throw error;
        toast.success('Experiencia actualizada');
      } else {
        const { error } = await supabase.from('experiencias').insert([expForm]);
        if (error) throw error;
        toast.success('Experiencia creada');
      }
      setShowExpForm(false);
      setEditingExp(null);
      setExpForm({ 
        titulo: '', descripcion: '', precio: '', duracion: '', categoria: '', imagen: '', estado: true, fecha_salida: '',
        transporte: '', ubicacion: '', alojamiento: '', regimen: '', itinerario: '', imagenes: []
      });
      fetchData();
    } catch (error) {
      toast.error('Error al guardar experiencia');
    }
  };

  const deleteExp = async (id) => {
    if(!window.confirm('¿Eliminar esta experiencia?')) return;
    try {
      const { error } = await supabase.from('experiencias').delete().eq('id', id);
      if (error) throw error;
      toast.success('Experiencia eliminada');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const toggleExpStatus = async (id, currentStatus) => {
    try {
      const { error } = await supabase.from('experiencias').update({ estado: !currentStatus }).eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      toast.error('Error al cambiar estado');
    }
  };

  // --- Reservas ---
  const updateResStatus = async (id, newStatus) => {
    try {
      const { error } = await supabase.from('reservas').update({ estado: newStatus }).eq('id', id);
      if (error) throw error;
      toast.success('Estado de reserva actualizado');
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar reserva');
    }
  };

  const deleteRes = async (id) => {
    if(!window.confirm('¿Eliminar esta reserva?')) return;
    try {
      const { error } = await supabase.from('reservas').delete().eq('id', id);
      if (error) throw error;
      toast.success('Reserva eliminada');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  // --- Mensajes ---
  const toggleMsgLeido = async (id, currentStatus) => {
    try {
      const { error } = await supabase.from('mensajes').update({ leido: !currentStatus }).eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar mensaje');
    }
  };

  const deleteMsg = async (id) => {
    if(!window.confirm('¿Eliminar este mensaje?')) return;
    try {
      const { error } = await supabase.from('mensajes').delete().eq('id', id);
      if (error) throw error;
      toast.success('Mensaje eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  // --- Configuracion Social ---
  const handleSocialSubmit = async (e) => {
    e.preventDefault();
    setSavingSocial(true);
    try {
      const { error } = await supabase
        .from('configuracion')
        .update({
          instagram_url: socialConfig.instagram_url,
          facebook_url: socialConfig.facebook_url,
          whatsapp_number: socialConfig.whatsapp_number,
          direccion: socialConfig.direccion,
          email_contacto: socialConfig.email_contacto,
          google_maps_url: socialConfig.google_maps_url,
          updated_at: new Date().toISOString()
        })
        .eq('id', 1);

      if (error) throw error;
      toast.success('Configuración guardada correctamente');
      fetchData();
    } catch (error) {
      console.error('Error saving social config:', error);
      toast.error('Error al guardar la configuración');
    } finally {
      setSavingSocial(false);
    }
  };

  const handleNosotrosSubmit = async (e) => {
    e.preventDefault();
    setSavingNosotros(true);
    try {
      const { error } = await supabase
        .from('nosotros')
        .update({
          ...nosotros,
          updated_at: new Date().toISOString()
        })
        .eq('id', 1);

      if (error) throw error;
      toast.success('Sección Nosotros actualizada');
      fetchData();
    } catch (error) {
      console.error('Error saving nosotros:', error);
      toast.error('Error al guardar');
    } finally {
      setSavingNosotros(false);
    }
  };

  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingFaq) {
        const { error } = await supabase.from('faqs').update(faqForm).eq('id', editingFaq.id);
        if (error) throw error;
        toast.success('FAQ actualizada');
      } else {
        const { error } = await supabase.from('faqs').insert([faqForm]);
        if (error) throw error;
        toast.success('FAQ creada');
      }
      setShowFaqForm(false);
      setEditingFaq(null);
      setFaqForm({ pregunta: '', respuesta: '', orden: 0 });
      fetchData();
    } catch (error) {
      toast.error('Error al guardar FAQ');
    }
  };

  const deleteFaq = async (id) => {
    if(!window.confirm('¿Eliminar esta FAQ?')) return;
    try {
      const { error } = await supabase.from('faqs').delete().eq('id', id);
      if (error) throw error;
      toast.success('FAQ eliminada');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const handleAddPost = async (e) => {
    e.preventDefault();
    if (!selectedFile && !postForm.imagen_url) {
      toast.error('Selecciona un archivo o ingresa una URL');
      return;
    }

    setIsUploading(true);
    try {
      let finalUrl = postForm.imagen_url;
      let mediaType = postForm.media_type;

      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `instagram/${fileName}`;
        mediaType = selectedFile.type.startsWith('video') ? 'video' : 'image';

        const { error: uploadError, data } = await supabase.storage
          .from('social')
          .upload(filePath, selectedFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('social')
          .getPublicUrl(filePath);

        finalUrl = publicUrl;
      }

      const { error } = await supabase.from('instagram_posts').insert([
        { 
          imagen_url: finalUrl, 
          post_url: postForm.post_url, 
          media_type: mediaType,
          orden: instagramPosts.length + 1 
        }
      ]);
      
      if (error) throw error;
      
      toast.success('Post agregado con éxito');
      setPostForm({ imagen_url: '', post_url: '', media_type: 'image' });
      setSelectedFile(null);
      setIsAddingPost(false);
      fetchData();
    } catch (error) {
      console.error('Error adding post:', error);
      toast.error('Error al agregar post: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const deletePost = async (id) => {
    if(!window.confirm('¿Eliminar este post de Instagram?')) return;
    try {
      const { error } = await supabase.from('instagram_posts').delete().eq('id', id);
      if (error) throw error;
      toast.success('Post eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'experiencias', label: 'Experiencias', icon: Map },
    { id: 'nosotros', label: 'Nosotros', icon: Plus },
    { id: 'faqs', label: 'FAQ', icon: MessageSquare },
    { id: 'reservas', label: 'Reservas', icon: CalendarCheck },
    { id: 'mensajes', label: 'Mensajes', icon: MessageSquare },
    { id: 'redes', label: 'Redes', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-gray-900 text-white flex-shrink-0">
        <div className="p-4 border-b border-gray-800">
          <div className="bg-white rounded-xl p-2 inline-block">
            <img src="/logo.png" alt="Admin" className="h-16 w-auto object-contain" />
          </div>
          <a href="#/" className="text-xs text-gray-400 hover:text-white mt-2 block">← Volver al sitio</a>
        </div>
        <nav className="mt-6">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center px-6 py-4 text-left transition-colors ${
                  activeTab === tab.id ? 'bg-[#1DA1D2] text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">Cargando datos...</div>
        ) : (
          <>
            {/* DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                  <button 
                    onClick={handleSeed}
                    disabled={isSeeding}
                    className="flex items-center px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors text-sm font-medium"
                  >
                    <Database className="w-4 h-4 mr-2" />
                    {isSeeding ? 'Inicializando...' : 'Inicializar Datos (Seed)'}
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium mb-1">Total Experiencias</div>
                    <div className="text-4xl font-bold text-gray-900">{stats.exp}</div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium mb-1">Total Reservas</div>
                    <div className="text-4xl font-bold text-[#1DA1D2]">{stats.res}</div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium mb-1">Mensajes Recibidos</div>
                    <div className="text-4xl font-bold text-[#EC4899]">{stats.msg}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-bold mb-4">Últimas Reservas</h3>
                    <div className="space-y-4">
                      {reservations.slice(0, 5).map(res => (
                        <div key={res.id} className="flex justify-between items-center pb-4 border-b border-gray-50 last:border-0">
                          <div>
                            <div className="font-medium text-gray-900">{res.nombre}</div>
                            <div className="text-sm text-gray-500">{res.experiencias?.titulo} - {res.fecha}</div>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${res.estado === 'confirmada' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {res.estado}
                          </span>
                        </div>
                      ))}
                      {reservations.length === 0 && <p className="text-gray-500 text-sm">No hay reservas.</p>}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-bold mb-4">Últimos Mensajes</h3>
                    <div className="space-y-4">
                      {messages.slice(0, 5).map(msg => (
                        <div key={msg.id} className="pb-4 border-b border-gray-50 last:border-0">
                          <div className="flex justify-between items-start mb-1">
                            <div className="font-medium text-gray-900">{msg.nombre}</div>
                            {!msg.leido && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                          </div>
                          <div className="text-sm text-gray-500 truncate">{msg.mensaje}</div>
                        </div>
                      ))}
                      {messages.length === 0 && <p className="text-gray-500 text-sm">No hay mensajes.</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* EXPERIENCIAS */}
            {activeTab === 'experiencias' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h1 className="text-3xl font-bold text-gray-900">Gestión de Experiencias</h1>
                  <button 
                    onClick={() => { 
                      setEditingExp(null); 
                      setExpForm({ 
                        titulo: '', descripcion: '', precio: '', duracion: '', categoria: '', imagen: '', estado: true, fecha_salida: '',
                        transporte: '', ubicacion: '', alojamiento: '', regimen: '', itinerario: '', imagenes: []
                      }); 
                      setShowExpForm(true); 
                    }}
                    className="bg-[#1DA1D2] text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-600 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Nueva Experiencia
                  </button>
                </div>

                {showExpForm && (
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                    <h3 className="text-xl font-bold mb-4">{editingExp ? 'Editar Experiencia' : 'Crear Experiencia'}</h3>
                    <form onSubmit={handleExpSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Título</label>
                        <input required type="text" value={expForm.titulo} onChange={e => setExpForm({...expForm, titulo: e.target.value})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Descripción</label>
                        <textarea required rows="2" value={expForm.descripcion} onChange={e => setExpForm({...expForm, descripcion: e.target.value})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Precio (USD)</label>
                        <input required type="number" value={expForm.precio} onChange={e => setExpForm({...expForm, precio: e.target.value})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Duración (ej. 5 días)</label>
                        <input required type="text" value={expForm.duracion} onChange={e => setExpForm({...expForm, duracion: e.target.value})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Fecha de Salida (ej. Octubre 2026)</label>
                        <input type="text" value={expForm.fecha_salida} onChange={e => setExpForm({...expForm, fecha_salida: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Mayo 2026" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Categoría</label>
                        <input required type="text" value={expForm.categoria} onChange={e => setExpForm({...expForm, categoria: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Relax/Lujo" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Imagen / Video (URL)</label>
                        <input type="url" value={expForm.imagen} onChange={e => setExpForm({...expForm, imagen: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="https://..." />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Ubicación (ej. Iguazú - AR)</label>
                        <input type="text" value={expForm.ubicacion} onChange={e => setExpForm({...expForm, ubicacion: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Iguazú - Argentina" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Transporte (ej. Vuelos Incluidos)</label>
                        <input type="text" value={expForm.transporte} onChange={e => setExpForm({...expForm, transporte: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Vuelos Incluidos" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Alojamiento (ej. Hotel 5*)</label>
                        <input type="text" value={expForm.alojamiento} onChange={e => setExpForm({...expForm, alojamiento: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Hotel / Resort" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Régimen (ej. Desayuno)</label>
                        <input type="text" value={expForm.regimen} onChange={e => setExpForm({...expForm, regimen: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Desayuno / All Inclusive" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Itinerario (Día a día)</label>
                        <textarea rows="4" value={expForm.itinerario} onChange={e => setExpForm({...expForm, itinerario: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="Día 1: Llegada... Día 2: Excursión..." />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-2">O subir desde dispositivo</label>
                        <div className="flex items-center gap-4 p-4 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50 hover:bg-white hover:border-[#1DA1D2] transition-all cursor-pointer relative group">
                          <input 
                            type="file" 
                            accept="image/*,video/*"
                            onChange={async (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                const url = await handleFileUpload(file);
                                if (url) setExpForm({...expForm, imagen: url});
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            disabled={isUploading}
                          />
                          <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-gray-400 group-hover:text-[#1DA1D2] transition-colors">
                            {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-700">{isUploading ? 'Subiendo...' : 'Selecciona una imagen o video'}</p>
                            <p className="text-xs text-gray-400">Archivos permitidos: JPG, PNG, MP4, MOV</p>
                          </div>
                        </div>
                        {expForm.imagen && (
                          <div className="mt-4 aspect-video rounded-xl overflow-hidden border border-gray-100 bg-black flex items-center justify-center relative shadow-lg">
                            {expForm.imagen.match(/\.(mp4|mov|webm)$|video/i) ? (
                              <video src={expForm.imagen} className="w-full h-full object-cover" controls />
                            ) : (
                              <img src={expForm.imagen} alt="Portada" className="w-full h-full object-cover" />
                            )}
                            <div className="absolute top-2 right-2 bg-[#1DA1D2] px-2 py-1 rounded text-[10px] text-white font-bold uppercase tracking-wider">Portada Principal</div>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-2 border-t border-gray-100 pt-6 mt-2">
                        <label className="block text-sm font-bold mb-4 text-gray-900 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-[#1DA1D2]" /> Galería de Imágenes
                        </label>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-4">
                          {expForm.imagenes && expForm.imagenes.map((img, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
                              <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                              <div className="absolute top-1 left-1 flex gap-1">
                                <button 
                                  type="button"
                                  onClick={() => setExpForm({...expForm, imagen: img})}
                                  className={`p-1 rounded-lg transition-colors ${expForm.imagen === img ? 'bg-yellow-400 text-white' : 'bg-black/50 text-white hover:bg-yellow-400 opacity-0 group-hover:opacity-100'}`}
                                  title="Establecer como principal"
                                >
                                  <Star className={`w-3 h-3 ${expForm.imagen === img ? 'fill-current' : ''}`} />
                                </button>
                              </div>
                              <button 
                                type="button"
                                onClick={() => {
                                  const newImgs = [...expForm.imagenes];
                                  newImgs.splice(idx, 1);
                                  setExpForm({...expForm, imagenes: newImgs});
                                }}
                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          
                          <div className="relative aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center bg-gray-50 hover:bg-white hover:border-[#1DA1D2] transition-all cursor-pointer">
                            <input 
                              type="file" 
                              multiple
                              accept="image/*"
                              onChange={async (e) => {
                                const files = Array.from(e.target.files);
                                for (const file of files) {
                                  const url = await handleFileUpload(file);
                                  if (url) {
                                    setExpForm(prev => ({...prev, imagenes: [...(prev.imagenes || []), url]}));
                                  }
                                }
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              disabled={isUploading}
                            />
                            {isUploading ? <Loader2 className="w-5 h-5 animate-spin text-gray-400" /> : <Plus className="w-5 h-5 text-gray-400" />}
                            <span className="text-[10px] font-bold text-gray-400 mt-1">Añadir</span>
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-2 flex justify-end gap-2 mt-4">
                        <button type="button" onClick={() => setShowExpForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                        <button type="submit" disabled={isUploading} className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50">
                          {isUploading ? 'Esperando subida...' : 'Guardar'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="p-4 font-medium text-gray-600">Experiencia</th>
                        <th className="p-4 font-medium text-gray-600">Precio</th>
                        <th className="p-4 font-medium text-gray-600">Estado</th>
                        <th className="p-4 font-medium text-gray-600 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {experiences.map(exp => (
                        <tr key={exp.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                          <td className="p-4">
                            <div className="font-medium text-gray-900">{exp.titulo}</div>
                            <div className="text-sm text-gray-500">{exp.categoria}</div>
                          </td>
                          <td className="p-4">${exp.precio}</td>
                          <td className="p-4">
                            <button 
                              onClick={() => toggleExpStatus(exp.id, exp.estado)}
                              className={`px-2 py-1 rounded text-xs font-medium ${exp.estado ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}
                            >
                              {exp.estado ? 'Activo' : 'Inactivo'}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <button onClick={() => { setEditingExp(exp); setExpForm(exp); setShowExpForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg mr-1"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => deleteExp(exp.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* RESERVAS */}
            {activeTab === 'reservas' && (
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Gestión de Reservas</h1>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="p-4 font-medium text-gray-600">Cliente</th>
                        <th className="p-4 font-medium text-gray-600">Experiencia</th>
                        <th className="p-4 font-medium text-gray-600">Fecha / Pax</th>
                        <th className="p-4 font-medium text-gray-600">Estado</th>
                        <th className="p-4 font-medium text-gray-600 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map(res => (
                        <tr key={res.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                          <td className="p-4">
                            <div className="font-medium text-gray-900">{res.nombre}</div>
                            <div className="text-sm text-gray-500 flex flex-col gap-1">
                              <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {res.email}</span>
                              {res.telefono && <span className="flex items-center gap-1 text-[#1DA1D2] font-medium"><Phone className="w-3 h-3" /> {res.telefono}</span>}
                            </div>
                          </td>
                          <td className="p-4 text-gray-700">{res.experiencias?.titulo || 'N/A'}</td>
                          <td className="p-4 text-gray-700">{res.fecha} <br/><span className="text-sm text-gray-500">{res.personas} personas</span></td>
                          <td className="p-4">
                            <select 
                              value={res.estado}
                              onChange={(e) => updateResStatus(res.id, e.target.value)}
                              className={`text-sm rounded-lg border-gray-200 p-1 ${res.estado === 'confirmada' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="confirmada">Confirmada</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <button onClick={() => deleteRes(res.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MENSAJES */}
            {activeTab === 'mensajes' && (
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Mensajes de Contacto</h1>
                <div className="grid gap-4">
                  {messages.map(msg => (
                    <div key={msg.id} className={`bg-white p-6 rounded-3xl shadow-sm border transition-all ${msg.leido ? 'border-gray-100' : 'border-blue-200 bg-blue-50/30'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex gap-4 items-center">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${msg.leido ? 'bg-gray-100 text-gray-400' : 'bg-blue-100 text-blue-600'}`}>
                            <MessageSquare className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg leading-none mb-1">{msg.nombre}</h3>
                            <div className="flex gap-3 text-sm">
                              <a href={`mailto:${msg.email}`} className="text-[#1DA1D2] hover:underline flex items-center gap-1">
                                <Mail className="w-3 h-3" /> {msg.email}
                              </a>
                              {msg.telefono && (
                                <span className="text-gray-500 flex items-center gap-1">
                                  <Phone className="w-3 h-3" /> {msg.telefono}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => toggleMsgLeido(msg.id, msg.leido)}
                            className={`p-2 rounded-xl transition-colors ${msg.leido ? 'text-gray-400 hover:bg-gray-100' : 'text-blue-600 bg-blue-100 hover:bg-blue-200'}`}
                            title={msg.leido ? "Marcar como no leído" : "Marcar como leído"}
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button onClick={() => deleteMsg(msg.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Destino</span>
                          <p className="text-gray-900 font-medium flex items-center gap-2">
                            <Plane className="w-4 h-4 text-[#1DA1D2]" /> {msg.destino || 'No especificado'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Fechas</span>
                          <p className="text-gray-900 font-medium flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-[#EC4899]" /> 
                            {msg.fecha_inicio ? `${msg.fecha_inicio} al ${msg.fecha_fin || '?'}` : 'Flexible'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pasajeros</span>
                          <p className="text-gray-900 font-medium flex items-center gap-2">
                            <UsersIcon className="w-4 h-4 text-gray-600" /> {msg.pasajeros || 1} {msg.pasajeros === 1 ? 'Persona' : 'Personas'}
                          </p>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-gray-100">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Mensaje / Comentarios</span>
                        <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">{msg.mensaje || 'Sin comentarios adicionales.'}</p>
                      </div>

                      <div className="mt-4 flex justify-between items-center text-[10px] text-gray-400 font-medium uppercase tracking-widest">
                        <span>Canal: Formulario Web</span>
                        <span>Recibido: {new Date(msg.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                  {messages.length === 0 && <div className="text-center py-12 text-gray-500">No hay mensajes.</div>}
                </div>
              </div>
            )}

            {/* NOSOTROS */}
            {activeTab === 'nosotros' && (
              <div className="max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Gestión de "Nosotros"</h1>
                <form onSubmit={handleNosotrosSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Título Principal</label>
                      <input type="text" value={nosotros.titulo} onChange={e => setNosotros({...nosotros, titulo: e.target.value})} className="w-full p-3 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Subtítulo</label>
                      <input type="text" value={nosotros.subtitulo} onChange={e => setNosotros({...nosotros, subtitulo: e.target.value})} className="w-full p-3 border rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Descripción General</label>
                    <textarea rows="4" value={nosotros.descripcion} onChange={e => setNosotros({...nosotros, descripcion: e.target.value})} className="w-full p-3 border rounded-xl" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Misión</label>
                      <textarea rows="3" value={nosotros.mision} onChange={e => setNosotros({...nosotros, mision: e.target.value})} className="w-full p-3 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Visión</label>
                      <textarea rows="3" value={nosotros.vision} onChange={e => setNosotros({...nosotros, vision: e.target.value})} className="w-full p-3 border rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Imagen de Fondo (URL)</label>
                        <input 
                          type="url" 
                          value={nosotros.imagen_url} 
                          onChange={e => setNosotros({...nosotros, imagen_url: e.target.value})} 
                          className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#1DA1D2] outline-none text-sm" 
                          placeholder="https://images.unsplash.com/..."
                        />
                      </div>
                      
                      <div className="relative group p-6 border-2 border-dashed border-gray-100 rounded-3xl bg-gray-50/50 hover:bg-white hover:border-[#1DA1D2] transition-all cursor-pointer">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const url = await handleFileUpload(file);
                              if (url) setNosotros({...nosotros, imagen_url: url});
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          disabled={isUploading}
                        />
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-gray-400 group-hover:text-[#1DA1D2] transition-colors shrink-0">
                            {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-700">Subir nueva imagen</p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Desde tu dispositivo</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="aspect-video rounded-2xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center">
                      {nosotros.imagen_url ? (
                        <img src={nosotros.imagen_url} alt="Vista previa" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center p-4">
                          <Image className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                          <span className="text-xs text-gray-400">Sin imagen configurada</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button type="submit" disabled={savingNosotros} className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition-all disabled:opacity-50">
                    {savingNosotros ? 'Guardando...' : 'Actualizar Sección "Nosotros"'}
                  </button>
                </form>
              </div>
            )}

            {/* FAQS */}
            {activeTab === 'faqs' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h1 className="text-3xl font-bold text-gray-900">Gestión de FAQs</h1>
                  <button 
                    onClick={() => { setEditingFaq(null); setFaqForm({ pregunta: '', respuesta: '', orden: faqs.length + 1 }); setShowFaqForm(true); }}
                    className="bg-[#1DA1D2] text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-600 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Nueva FAQ
                  </button>
                </div>

                {showFaqForm && (
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                    <h3 className="text-xl font-bold mb-4">{editingFaq ? 'Editar FAQ' : 'Crear FAQ'}</h3>
                    <form onSubmit={handleFaqSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Pregunta</label>
                        <input required type="text" value={faqForm.pregunta} onChange={e => setFaqForm({...faqForm, pregunta: e.target.value})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Respuesta</label>
                        <textarea required rows="3" value={faqForm.respuesta} onChange={e => setFaqForm({...faqForm, respuesta: e.target.value})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div className="w-32">
                        <label className="block text-sm font-medium mb-1">Orden</label>
                        <input type="number" value={faqForm.orden} onChange={e => setFaqForm({...faqForm, orden: parseInt(e.target.value)})} className="w-full p-2 border rounded-lg" />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowFaqForm(false)} className="px-4 py-2 text-gray-600">Cancelar</button>
                        <button type="submit" className="px-4 py-2 bg-gray-900 text-white rounded-lg">Guardar FAQ</button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="grid gap-4">
                  {faqs.map(faq => (
                    <div key={faq.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-start">
                      <div className="flex-1">
                        <div className="text-sm text-[#1DA1D2] font-bold mb-1">#{faq.orden}</div>
                        <h3 className="font-bold text-gray-900 mb-2">{faq.pregunta}</h3>
                        <p className="text-gray-600 text-sm">{faq.respuesta}</p>
                      </div>
                      <div className="ml-4 flex gap-2">
                        <button onClick={() => { setEditingFaq(faq); setFaqForm(faq); setShowFaqForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteFaq(faq.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                  {faqs.length === 0 && <p className="text-center py-12 text-gray-400">No hay FAQs configuradas.</p>}
                </div>
              </div>
            )}
            {/* REDES SOCIALES */}
            {activeTab === 'redes' && (
              <div className="space-y-12">
                <div className="max-w-2xl bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <h1 className="text-3xl font-bold text-gray-900 mb-6">Configuración Global</h1>
                  <p className="text-gray-500 mb-6 font-medium">
                    Configura los enlaces de tus redes sociales y datos de contacto globales.
                  </p>
                  <form onSubmit={handleSocialSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700">Instagram URL</label>
                      <input 
                        type="url" 
                        required
                        value={socialConfig.instagram_url}
                        onChange={e => setSocialConfig({...socialConfig, instagram_url: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700">Facebook URL</label>
                      <input 
                        type="url" 
                        required
                        value={socialConfig.facebook_url}
                        onChange={e => setSocialConfig({...socialConfig, facebook_url: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700">WhatsApp</label>
                      <input 
                        type="text" 
                        required
                        value={socialConfig.whatsapp_number}
                        onChange={e => setSocialConfig({...socialConfig, whatsapp_number: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1DA1D2] outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold mb-2">Dirección</label>
                        <input type="text" value={socialConfig.direccion} onChange={e => setSocialConfig({...socialConfig, direccion: e.target.value})} className="w-full p-3 border rounded-xl" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-2">Email Contacto</label>
                        <input type="email" value={socialConfig.email_contacto} onChange={e => setSocialConfig({...socialConfig, email_contacto: e.target.value})} className="w-full p-3 border rounded-xl" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Google Maps Embed URL</label>
                      <input type="url" value={socialConfig.google_maps_url} onChange={e => setSocialConfig({...socialConfig, google_maps_url: e.target.value})} className="w-full p-3 border rounded-xl" />
                    </div>
                    <button type="submit" disabled={savingSocial} className="w-full bg-[#1DA1D2] text-white font-bold py-4 rounded-xl hover:bg-blue-600 transition-all">
                      {savingSocial ? 'Guardando...' : 'Guardar Configuración'}
                    </button>
                  </form>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Feed de Instagram</h2>
                      <p className="text-sm text-gray-500">Gestiona las imágenes de la web.</p>
                    </div>
                    <button onClick={() => setIsAddingPost(!isAddingPost)} className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm">
                      {isAddingPost ? 'Cancelar' : 'Agregar Post'}
                    </button>
                  </div>

                  {isAddingPost && (
                    <form onSubmit={handleAddPost} className="bg-gray-50 p-6 rounded-xl mb-8 space-y-4 border border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Archivo</label>
                          <input type="file" accept="image/*,video/*" onChange={e => setSelectedFile(e.target.files[0])} className="w-full p-2 border rounded-lg text-sm bg-white" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">URL Enlace</label>
                          <input type="url" value={postForm.post_url} onChange={e => setPostForm({ ...postForm, post_url: e.target.value })} className="w-full p-2 border rounded-lg text-sm bg-white" />
                        </div>
                      </div>
                      <button type="submit" disabled={isUploading} className="w-full bg-[#1DA1D2] text-white py-3 rounded-lg font-bold">
                        {isUploading ? 'Subiendo...' : 'Guardar Post'}
                      </button>
                    </form>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {instagramPosts.map(post => (
                      <div key={post.id} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                        <img src={post.imagen_url} className="w-full h-full object-cover" alt="IG Post" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button onClick={() => deletePost(post.id)} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}