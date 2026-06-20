import Link from 'next/link';
import NavbarUser from './components/navbaruser'; 
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth/next"; 

export default async function MarcommDashboard() {
  // CEK STATUS LOGIN DI SERVER
  const session = await getServerSession();

  // 1. AMBIL DATA PARTNERSHIP REAL DARI DATABASE
  const realPartnerships = await prisma.partnership.findMany({
    orderBy: { createdAt: 'desc' },
    take: 3, 
  });

  // 2. AMBIL DATA VIP REAL DARI DATABASE (Tampilin 4 paling baru buat preview)
  const realVipGuests = await prisma.vipGuest.findMany({
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  // 3. NGITUNG STATISTIK OTOMATIS DARI DATABASE
  const totalRelasi = await prisma.partnership.count();
  const proposalOnProgress = await prisma.partnership.count({
    where: {
      status: {
        in: ['Target', 'Proposal Dikirim', 'Follow Up']
      }
    }
  });

  const vipHadirCount = await prisma.vipGuest.count({
    where: {
      status: 'Konfirmasi Hadir'
    }
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* NAVBAR */}
      <nav className="bg-white p-6 flex justify-between items-center border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xl font-black text-blue-700 hover:opacity-80 transition-opacity">
            Marketing Communication Irmala
          </Link>
        </div>
        
        {/* LOGIKA NAVIGASI LOGIN / PROFIL */}
        {session ? (
          <NavbarUser 
            name="Admin Marcomm" 
            role="MARCOMM" 
            initial="M" 
          />
        ) : (
          <Link href="/login" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-sm flex items-center gap-2">
            Login Admin
          </Link>
        )}
      </nav>

      <main className="max-w-6xl mx-auto p-4 md:p-6 pb-12">
        {/* HEADER & STATS */}
        <div className="mb-8 mt-4">
          <h1 className="text-2xl font-black text-slate-900 mb-6">Dashboard Komunikasi & Relasi</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-white p-6 rounded-2xl border border-green-100 shadow-sm">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">VIP Konfirmasi Hadir</p>
              <h3 className="text-4xl font-black text-green-600 mt-2">{vipHadirCount} <span className="text-sm font-medium text-slate-500">Tamu</span></h3>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Proposal On Progress</p>
              <h3 className="text-4xl font-black text-amber-500 mt-2">{proposalOnProgress} <span className="text-sm font-medium text-slate-500">Instansi</span></h3>
            </div>
            
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-2xl shadow-md text-white">
              <p className="text-sm font-bold text-blue-200 uppercase tracking-wider">Total Database Relasi</p>
              <h3 className="text-4xl font-black mt-2">{totalRelasi} <span className="text-sm font-medium text-blue-200">Kontak</span></h3>
            </div>
          </div>
        </div>

        {/* DUA KOLOM UTAMA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* BAGIAN 1: MANAJEMEN UNDANGAN VIP & RSVP */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-lg font-black text-slate-800">Undangan VIP & RSVP</h2>
              </div>
              
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-wider">
                    <tr>
                      <th className="p-4">Nama & Jabatan</th>
                      <th className="p-4 text-center">Status Undangan</th>
                      <th className="p-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {realVipGuests.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="p-8 text-center text-slate-400 font-bold">
                          Belum ada data tamu.
                        </td>
                      </tr>
                    ) : (
                      realVipGuests.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 font-bold text-slate-700">
                            {item.nama}
                            <div className="text-[10px] text-slate-400 font-normal mt-0.5">{item.jabatan}</div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                              item.status === 'Konfirmasi Hadir' ? 'bg-green-100 text-green-700' : 
                              item.status === 'Dikirim' ? 'bg-blue-100 text-blue-700' : 
                              item.status === 'Tidak Hadir' ? 'bg-red-100 text-red-700' : 
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            {session ? (
                              <Link href="/vip" className="text-slate-400 hover:text-amber-500 font-bold text-xs bg-slate-50 px-3 py-1 rounded-md transition-colors border border-slate-200">
                                Edit
                              </Link>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic font-medium">Hanya Admin</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-white">
              <Link href="/vip" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md transition-all flex justify-center items-center gap-2">
                Data Tamu <span className="text-lg leading-none">→</span>
              </Link>
            </div>
          </div>

          {/* BAGIAN 2: PARTNERSHIP & SPONSORSHIP */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-lg font-black text-slate-800">Partnership Terbaru</h2>
              </div>
              <div className="p-4 flex flex-col gap-3">
                {realPartnerships.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-sm font-bold">
                    Belum ada data relasi ditambahkan.
                  </div>
                ) : (
                  realPartnerships.map((partner) => (
                    <div key={partner.id} className="border border-slate-100 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all group flex justify-between items-center bg-white">
                      <div>
                        <h4 className="font-black text-slate-800 group-hover:text-blue-700 transition-colors">{partner.instansi}</h4>
                        <p className="text-xs font-semibold text-slate-500 mt-1">PIC: {partner.pic} • <span className="text-amber-500">{partner.kategori}</span></p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                          partner.status === 'Deal' ? 'bg-green-100 text-green-700' : 
                          partner.status === 'Follow Up' ? 'bg-amber-100 text-amber-700' : 
                          partner.status === 'Ditolak' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {partner.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-4 pt-0">
              <Link href="/partnership" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md transition-all flex justify-center items-center gap-2">
                Data Sponsorship <span className="text-lg leading-none">→</span>
              </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}