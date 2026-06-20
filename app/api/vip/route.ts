import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; 
import { getServerSession } from "next-auth/next";

// [READ] Ambil semua data tamu (Aman diakses publik)
export async function GET() {
  try {
    const data = await prisma.vipGuest.findMany({
      orderBy: { createdAt: 'desc' } 
    });
    return NextResponse.json({ success: true, data });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal ambil data VIP' }, { status: 500 });
  }
}

// [CREATE] Tambah tamu baru
export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { nama, jabatan, status } = body;
    
    const newGuest = await prisma.vipGuest.create({
      data: { nama, jabatan, status }
    });
    
    return NextResponse.json({ success: true, data: newGuest });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal tambah data VIP' }, { status: 500 });
  }
}

// [UPDATE] Edit data tamu
export async function PUT(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { id, nama, jabatan, status } = body;
    
    const updatedGuest = await prisma.vipGuest.update({
      where: { id: Number(id) },
      data: { nama, jabatan, status }
    });
    
    return NextResponse.json({ success: true, data: updatedGuest });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal update data VIP' }, { status: 500 });
  }
}

// [DELETE] Hapus tamu
export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) return NextResponse.json({ success: false, error: 'ID tidak ditemukan' }, { status: 400 });

    await prisma.vipGuest.delete({
      where: { id: Number(id) }
    });
    
    return NextResponse.json({ success: true, message: 'Data berhasil dihapus' });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal hapus data VIP' }, { status: 500 });
  }
}