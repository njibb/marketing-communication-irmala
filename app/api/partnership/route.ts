import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Sesuaikan kalau path prisma lu beda
import { getServerSession } from "next-auth/next";

export async function GET() {
  try {
    const data = await prisma.partnership.findMany({
      orderBy: { createdAt: 'desc' } // Biar data yang baru ditambah muncul duluan
    });
    return NextResponse.json({ success: true, data });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal ambil data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const newPartner = await prisma.partnership.create({ data: body });
    return NextResponse.json({ success: true, data: newPartner }, { status: 201 });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal tambah data' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { id, ...data } = body;
    const updated = await prisma.partnership.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: updated });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal update data' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await request.json();
    await prisma.partnership.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Data dihapus' });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gagal hapus data' }, { status: 500 });
  }
}