'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function KanbanClient({ dataAwal }: { dataAwal: any[] }) {
  const router = useRouter();
  const columns = ["Target", "Proposal Dikirim", "Follow Up", "Deal", "Ditolak"];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    instansi: '', kategori: 'Sponsor', status: 'Target', pic: '', nominal: ''
  });

  // Buka Modal Tambah
  const openAddModal = () => {
    setEditId(null);
    setFormData({ instansi: '', kategori: 'Sponsor', status: 'Target', pic: '', nominal: '' });
    setIsModalOpen(true);
  };

  // Buka Modal Edit
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openEditModal = (item: any) => {
    setEditId(item.id);
    setFormData({ instansi: item.instansi, kategori: item.kategori, status: item.status, pic: item.pic, nominal: item.nominal });
    setIsModalOpen(true);
  };

  // Fungsi Hapus
  const handleDelete = async (id: string) => {
    if (!confirm('Yakin mau hapus data relasi ini?')) return;
    await fetch('/api/partnership', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh(); // Otomatis update UI
  };

  // Fungsi Simpan (Buat Tambah atau Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const url = '/api/partnership';
    const method = editId ? 'PUT' : 'POST';
    const bodyData = editId ? { id: editId, ...formData } : formData;

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyData),
    });

    setIsModalOpen(false);
    setIsLoading(false);
    router.refresh(); // Otomatis update UI
  };

  return (
    <>
      {/* HEADER dengan tombol Tambah */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-6 mt-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Sponsorship & Partnership</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Pantau pergerakan proposal dan status kerja sama.</p>
        </div>
        <button onClick={openAddModal} className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md transition-all">
          + Tambah Target
        </button>
      </div>

      {/* KANBAN BOARD */}
      <div className="flex flex-col lg:flex-row gap-6 lg:overflow-x-auto pb-4 items-stretch lg:items-start lg:snap-x lg:snap-mandatory">
        {columns.map((colName) => {
          const colItems = dataAwal.filter((item) => item.status === colName);
          
          let borderColor = "border-slate-200";
          if (colName === "Deal") borderColor = "border-green-400";
          if (colName === "Follow Up") borderColor = "border-amber-400";
          if (colName === "Ditolak") borderColor = "border-red-400";
          if (colName === "Proposal Dikirim") borderColor = "border-blue-400";

          return (
            <div key={colName} className="w-full lg:min-w-[300px] lg:max-w-[300px] bg-slate-100/50 rounded-2xl p-3 border border-slate-200 lg:snap-center flex-shrink-0">
              <div className={`flex justify-between items-center mb-4 pb-2 border-b-2 ${borderColor}`}>
                <h3 className="font-black text-slate-700 uppercase tracking-wide text-sm">{colName}</h3>
                <span className="bg-white text-slate-500 text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-sm">
                  {colItems.length}
                </span>
              </div>

              <div className="flex flex-col gap-3 min-h-[100px] lg:min-h-[150px]">
                {colItems.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs font-bold">Kosong</div>
                ) : (
                  colItems.map((item) => (
                    <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all group">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[9px] px-2 py-0.5 rounded-md font-black uppercase tracking-wider ${
                          item.kategori === 'Sponsor' ? 'bg-amber-100 text-amber-700' :
                          item.kategori === 'Donatur' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {item.kategori}
                        </span>
                        
                        {/* TOMBOL EDIT & HAPUS */}
                        <div className="flex gap-2 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEditModal(item)} className="text-blue-500 hover:text-blue-700">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                        </div>
                      </div>

                      <h4 className="font-black text-slate-800 text-sm leading-tight mb-1">{item.instansi}</h4>
                      <p className="text-xs text-slate-500 font-medium mb-3">PIC: {item.pic}</p>
                      
                      <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Bentuk / Nominal</p>
                        <p className="text-xs font-black text-slate-700">{item.nominal}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* POP-UP MODAL TAMBAH/EDIT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-xl font-black text-slate-800 mb-4">{editId ? 'Edit Data' : 'Tambah Target Baru'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nama Instansi / Tokoh</label>
                <input type="text" required value={formData.instansi} onChange={(e) => setFormData({...formData, instansi: e.target.value})} className="w-full border border-slate-200 p-3 rounded-xl focus:border-blue-500 outline-none" placeholder="Contoh: PT Logeeka Grup"/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kategori</label>
                  <select value={formData.kategori} onChange={(e) => setFormData({...formData, kategori: e.target.value})} className="w-full border border-slate-200 p-3 rounded-xl focus:border-blue-500 outline-none font-bold text-sm">
                    <option value="Sponsor">Sponsor</option>
                    <option value="Donatur">Donatur</option>
                    <option value="Relasi">Relasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full border border-slate-200 p-3 rounded-xl focus:border-blue-500 outline-none font-bold text-sm">
                    {columns.map(col => <option key={col} value={col}>{col}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nama PIC</label>
                  <input type="text" required value={formData.pic} onChange={(e) => setFormData({...formData, pic: e.target.value})} className="w-full border border-slate-200 p-3 rounded-xl focus:border-blue-500 outline-none text-sm" placeholder="Pak Budi"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nominal / Bentuk</label>
                  <input type="text" required value={formData.nominal} onChange={(e) => setFormData({...formData, nominal: e.target.value})} className="w-full border border-slate-200 p-3 rounded-xl focus:border-blue-500 outline-none text-sm" placeholder="Rp 500.000 / Barang"/>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 p-3 rounded-xl font-bold hover:bg-slate-200 transition-colors">Batal</button>
                <button type="submit" disabled={isLoading} className="flex-1 bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                  {isLoading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}