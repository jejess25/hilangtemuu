import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ claimId: string }> }
) {
  try {
    const { claimId } = await context.params;
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: { reportFound: true },
    });

    if (!claim) {
      return NextResponse.json(
        { success: false, message: "Klaim tidak ditemukan." },
        { status: 404 }
      );
    }

    // Access check
    const isClaimer = claim.claimerId === user.id;
    const isFinder = claim.reportFound.reporterId === user.id;
    const isAdmin = user.role === "ADMIN";

    if (!isClaimer && !isFinder && !isAdmin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const messages = await prisma.message.findMany({
      where: { claimId },
      include: {
        sender: {
          select: { id: true, fullName: true },
        },
      },
      orderBy: { sentAt: "asc" },
    });

    return NextResponse.json(
      { claimId, messages },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("GET Thread Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
