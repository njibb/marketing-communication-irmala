"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import NavbarUser from '@/app/components/navbaruser';
import { useSession } from 'next-auth/react'; // Tambahin ini

export default function PartnershipTracker() {
  const { data: session } = useSession(); // Panggil session
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any[]>([]); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    instansi: '',
    pic: '',
    kategori: 'Sponsor',
    status: 'Target',
    nominal: ''
  });

  const columns = ["Target", "Proposal Dikirim", "Follow Up", "Deal", "Ditolak"];

  const fetchData = async () => {
    try {
      const res = await fetch('/api/partnership');
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error("Gagal ambil data:", error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleInputChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const method = editId ? 'PUT' : 'POST';
      const payload = editId ? { id: editId, ...formData } : formData;

      const res = await fetch('/api/partnership', {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.success) {
        setIsModalOpen(false);
        resetForm();
        fetchData(); 
      } else {
        alert("Gagal menyimpan data!");
      }
    } catch (error) {
      console.error("Error submit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin mau hapus data ini?")) return;
    
    try {
      const res = await fetch('/api/partnership', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await res.json();
      if (result.success) {
        fetchData(); 
      }
    } catch (error) {
      console.error("Error delete:", error);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openEditModal = (item: any) => {
    setEditId(item.id);
    setFormData({
      instansi: item.instansi,
      pic: item.pic,
      kategori: item.kategori,
      status: item.status,
      nominal: item.nominal
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({ instansi: '', pic: '', kategori: 'Sponsor', status: 'Target', nominal: '' });
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative">
      <nav className="bg-white p-4 md:p-6 flex justify-between items-center border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2 md:gap-3">
          <Link href="/" className="text-lg md:text-xl font-black text-blue-700 hover:text-blue-800 transition-colors">
            Marketing Communication Irmala
          </Link>
          <span className="text-slate-400 font-bold mx-1 md:mx-2">/</span>
          <span className="bg-slate-800 text-white text-[9px] md:text-[10px] px-2 md:px-3 py-1 rounded-full font-bold uppercase tracking-widest whitespace-nowrap">
            Partnership Tracker
          </span>
        </div>
        <NavbarUser name="Admin Marcomm" role="MARCOMM" initial="M" />
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-6 pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-6 mt-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Sponsorship & Partnership</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Pantau pergerakan proposal dan status kerja sama.</p>
          </div>
          {session && (
            <button 
              onClick={() => { resetForm(); setIsModalOpen(true); }}
              className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md transition-all"
            >
              + Tambah Target
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:overflow-x-auto pb-4 items-stretch lg:items-start lg:snap-x lg:snap-mandatory">
          {columns.map((colName) => {
            const colItems = data.filter((item) => item.status === colName);
            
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
                    <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs font-bold">
                      Kosong
                    </div>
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
                          
                          {session && (
                            <div className="flex gap-2 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openEditModal(item)} className="text-slate-400 hover:text-amber-500 transition-colors" title="Edit">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                              </button>
                              <button onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-red-500 transition-colors" title="Hapus">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                              </button>
                            </div>
                          )}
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
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
            <h2 className="text-xl font-black text-slate-800 mb-4">
              {editId ? 'Edit Target' : 'Tambah Target Baru'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Instansi</label>
                <input type="text" name="instansi" value={formData.instansi} onChange={handleInputChange} placeholder="Contoh: PT Logeeka Grup" className="w-full border border-slate-200 rounded-lg p-3 mt-1 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Nama PIC / Kontak</label>
                <input type="text" name="pic" value={formData.pic} onChange={handleInputChange} placeholder="Contoh: Bapak Muslim" className="w-full border border-slate-200 rounded-lg p-3 mt-1 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Kategori</label>
                  <select name="kategori" value={formData.kategori} onChange={handleInputChange} className="w-full border border-slate-200 rounded-lg p-3 mt-1 text-sm focus:outline-none focus:border-blue-500 bg-white font-bold">
                    <option value="Sponsor">Sponsor</option>
                    <option value="Donatur">Donatur</option>
                    <option value="Relasi">Relasi</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange} className="w-full border border-slate-200 rounded-lg p-3 mt-1 text-sm focus:outline-none focus:border-blue-500 bg-white font-bold">
                    <option value="Target">Target</option>
                    <option value="Proposal Dikirim">Proposal Dikirim</option>
                    <option value="Follow Up">Follow Up</option>
                    <option value="Deal">Deal</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Bentuk / Nominal</label>
                <input type="text" name="nominal" value={formData.nominal} onChange={handleInputChange} placeholder="Contoh: Rp 500.000 / Barang" className="w-full border border-slate-200 rounded-lg p-3 mt-1 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
            </div>

            <div className="flex gap-3 mt-8 pt-4 border-t border-slate-100">
              <button 
                onClick={resetForm} 
                disabled={isLoading}
                className="flex-1 bg-slate-100 text-slate-600 p-3 rounded-xl font-bold hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-md flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? 'Menyimpan...' : (editId ? 'Update Target' : 'Simpan Target')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}