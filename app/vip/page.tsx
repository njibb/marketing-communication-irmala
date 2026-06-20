"use client";
import NavbarUser from '@/app/components/navbaruser';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function VipTracker() {
    const { data: session } = useSession();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [guests, setGuests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    nama: '',
    jabatan: '',
    status: 'Belum Dikirim'
  });

  const fetchGuests = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/vip');
      const result = await res.json();
      if (result.success) setGuests(result.data);
    } catch (error) {
      console.error("Gagal load data VIP", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchGuests();
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openModal = (guest: any = null) => {
    if (guest) {
      setIsEditing(true);
      setFormData({
        id: guest.id,
        nama: guest.nama,
        jabatan: guest.jabatan,
        status: guest.status
      });
    } else {
      setIsEditing(false);
      setFormData({ id: '', nama: '', jabatan: '', status: 'Belum Dikirim' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({ id: '', nama: '', jabatan: '', status: 'Belum Dikirim' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = isEditing ? 'PUT' : 'POST';
    
    try {
      const res = await fetch('/api/vip', {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const result = await res.json();
      if (result.success) {
        fetchGuests(); 
        closeModal();
      } else {
        alert('Gagal menyimpan data!');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmDelete = window.confirm('Yakin mau menghapus tamu ini dari daftar?');
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/vip?id=${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        fetchGuests();
      }
    } catch (error) {
      console.error("Gagal hapus data", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      <nav className="bg-white p-4 md:p-6 flex justify-between items-center border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2 md:gap-3">
          <Link href="/" className="text-lg md:text-xl font-black text-blue-700 hover:text-blue-800 transition-colors">
            Marketing Communication Irmala
          </Link>
          <span className="text-slate-400 font-bold mx-1 md:mx-2">/</span>
          <span className="bg-slate-800 text-white text-[9px] md:text-[10px] px-2 md:px-3 py-1 rounded-full font-bold uppercase tracking-widest whitespace-nowrap">
            Tamu VIP & RSVP
          </span>
        </div>
        <NavbarUser name="Admin Marcomm" role="MARCOMM" initial="M" />
      </nav>
    
      <main className="max-w-5xl mx-auto p-4 md:p-6 mt-6">
        <div className="flex justify-between items-center mb-6">
          <p className="text-slate-500 font-medium">
            Kelola daftar tamu undangan VIP untuk acara Karang Taruna.
          </p>
          {session && (
            <button 
              onClick={() => openModal()}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 shadow-md transition-all flex items-center gap-2"
            >
              + Tambah Tamu
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-5 w-16 text-center">No</th>
                  <th className="p-5">Nama Tamu</th>
                  <th className="p-5">Jabatan / Instansi</th>
                  <th className="p-5 text-center">Status Undangan</th>
                  <th className="p-5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400 font-bold">Memuat data tamu...</td>
                  </tr>
                ) : guests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400 font-bold">Belum ada tamu VIP yang didaftarkan.</td>
                  </tr>
                ) : (
                  guests.map((guest, index) => (
                    <tr key={guest.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="p-5 text-center font-bold text-slate-400">{index + 1}</td>
                      <td className="p-5 font-black text-slate-700">{guest.nama}</td>
                      <td className="p-5 font-semibold text-slate-500">{guest.jabatan}</td>
                      <td className="p-5 text-center">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                          guest.status === 'Konfirmasi Hadir' ? 'bg-green-100 text-green-700 border border-green-200' : 
                          guest.status === 'Dikirim' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 
                          guest.status === 'Tidak Hadir' ? 'bg-red-100 text-red-700 border border-red-200' : 
                          'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {guest.status}
                        </span>
                      </td>
                      <td className="p-5 text-center">
                        {session && (
                          <div className="flex justify-center gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => openModal(guest)}
                              className="text-amber-500 hover:text-amber-700 font-bold text-xs bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => handleDelete(guest.id)}
                              className="text-red-500 hover:text-red-700 font-bold text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              Hapus
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-black text-lg text-slate-800">
                {isEditing ? 'Edit Data Tamu VIP' : 'Tambah Tamu VIP'}
              </h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-red-500 font-bold text-xl">&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nama Tamu</label>
                <input 
                  type="text" 
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-slate-700"
                  placeholder="Contoh: Bapak Sutrisno"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Jabatan / Instansi</label>
                <input 
                  type="text" 
                  required
                  value={formData.jabatan}
                  onChange={(e) => setFormData({...formData, jabatan: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-slate-700"
                  placeholder="Contoh: Lurah Cipedak"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status Undangan</label>
                <select 
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-slate-700 bg-white"
                >
                  <option value="Belum Dikirim">Belum Dikirim</option>
                  <option value="Dikirim">Dikirim</option>
                  <option value="Konfirmasi Hadir">Konfirmasi Hadir</option>
                  <option value="Tidak Hadir">Tidak Hadir</option>
                </select>
              </div>

              <div className="flex gap-3 mt-4">
                <button 
                  type="button" 
                  onClick={closeModal}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}