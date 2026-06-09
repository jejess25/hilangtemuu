import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const claim = await prisma.claim.findUnique({
      where: { id },
      include: {
        reportFound: {
          include: {
            reporter: {
              select: { fullName: true, id: true },
            },
          },
        },
        reportLost: true,
        claimer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phoneNumber: true,
          },
        },
      },
    });

    if (!claim) {
      return NextResponse.json(
        { success: false, message: "Klaim tidak ditemukan." },
        { status: 404 }
      );
    }

    // Access check: only claimer, finder (found report author), or admin can view
    const isClaimer = claim.claimerId === user.id;
    const isFinder = claim.reportFound.reporterId === user.id;
    const isAdmin = user.role === "ADMIN";

    if (!isClaimer && !isFinder && !isAdmin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    return NextResponse.json(claim, { status: 200 });
  } catch (error: any) {
    console.error("GET Claim Detail Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
