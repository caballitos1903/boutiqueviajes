import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dtekwwfycwauepfxcafz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0ZWt3d2Z5Y3dhdWVwZnhjYWZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NzI5OTgsImV4cCI6MjA5MDA0ODk5OH0.ZwXGYb55lKkUyHnuA3vMcFedNk2-MwpJ4o4zwIO8u0w';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const seedDatabase = async () => {
  const sampleExperiences = [
    {
      titulo: 'París Romántico',
      descripcion: 'Descubre la ciudad del amor con acceso exclusivo a museos, cenas gourmet y paseos privados por el Sena.',
      precio: 2500,
      duracion: '5 días',
      categoria: 'Cultura/Lujo',
      imagen: 'https://images.unsplash.com/photo-1693222565091-660f96f85117',
      estado: true
    },
    {
      titulo: 'Maldivas Paraíso',
      descripcion: 'Desconecta del mundo en una villa sobre el agua con servicio de mayordomo 24/7 y spa de clase mundial.',
      precio: 3200,
      duracion: '7 días',
      categoria: 'Relax/Lujo',
      imagen: 'https://images.unsplash.com/photo-1553512313-64af79fdfe9c',
      estado: true
    },
    {
      titulo: 'Expedición Montaña',
      descripcion: 'Desafía tus límites con esta ruta de trekking guiada por expertos a través de paisajes alpinos impresionantes.',
      precio: 1800,
      duracion: '4 días',
      categoria: 'Aventura',
      imagen: 'https://images.unsplash.com/photo-1612003023592-7b989fc384ea',
      estado: true
    },
    {
      titulo: 'Japón Ancestral',
      descripcion: 'Sumérgete en la cultura milenaria, desde los templos de Kioto hasta la vibrante modernidad de Tokio.',
      precio: 2800,
      duracion: '10 días',
      categoria: 'Cultura',
      imagen: 'https://images.unsplash.com/photo-1700309281758-233a4d5806bb',
      estado: true
    },
    {
      titulo: 'Retiro Spa Resort',
      descripcion: 'Tres días de pura relajación con tratamientos holísticos, yoga al amanecer y gastronomía orgánica.',
      precio: 1500,
      duracion: '3 días',
      categoria: 'Relax',
      imagen: 'https://images.unsplash.com/photo-1519946713466-a84a422f7f62',
      estado: true
    },
    {
      titulo: 'Misterios de Perú',
      descripcion: 'Explora el Valle Sagrado y maravíllate con el amanecer en Machu Picchu en una experiencia inolvidable.',
      precio: 2200,
      duracion: '6 días',
      categoria: 'Aventura/Cultura',
      imagen: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1',
      estado: true
    },
    {
      titulo: 'Esencia de Tailandia',
      descripcion: 'Templos dorados, playas de arena blanca y una inmersión profunda en la cultura del sudeste asiático.',
      precio: 1900,
      duracion: '5 días',
      categoria: 'Relax/Cultura',
      imagen: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a',
      estado: true
    },
    {
      titulo: 'Alpes Suizos',
      descripcion: 'Lujo alpino en su máxima expresión. Esquí de primera clase, chalets privados y vistas panorámicas.',
      precio: 3500,
      duracion: '8 días',
      categoria: 'Aventura/Lujo',
      imagen: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99',
      estado: true
    }
  ];

  try {
    const { error } = await supabase.from('experiencias').insert(sampleExperiences);
    if (error) throw error;
    return { success: true, message: 'Base de datos inicializada con éxito' };
  } catch (error) {
    console.error('Error seeding database:', error);
    return { success: false, message: error.message };
  }
};