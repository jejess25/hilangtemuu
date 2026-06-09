import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "outgoing"; // incoming or outgoing
    const status = searchParams.get("status");

    let whereClause: any = {};

    if (status) {
      whereClause.status = status;
    }

    if (type === "incoming") {
      // Claims submitted by others on FOUND reports posted by the current user
      whereClause.reportFound = {
        reporterId: user.id,
      };
    } else {
      // Claims submitted by the current user
      whereClause.claimerId = user.id;
    }

    const claims = await prisma.claim.findMany({
      where: whereClause,
      include: {
        reportFound: true,
        reportLost: true,
        claimer: {
          select: {
            fullName: true,
            email: true,
            phoneNumber: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ claims }, { status: 200 });
  } catch (error: any) {
    console.error("GET Claims Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { reportFoundId, reportLostId, verificationAnswer, proofPhotoUrl } = await req.json();

    if (!reportFoundId || !verificationAnswer) {
      return NextResponse.json(
        { success: false, message: "Field wajib harus diisi." },
        { status: 400 }
      );
    }

    // Check if found report exists
    const foundReport = await prisma.report.findUnique({
      where: { id: reportFoundId },
    });

    if (!foundReport || foundReport.type !== "FOUND") {
      return NextResponse.json(
        { success: false, message: "Laporan barang temuan tidak valid." },
        { status: 400 }
      );
    }

    // Check if user already claimed this found report
    const existingClaim = await prisma.claim.findFirst({
      where: {
        reportFoundId,
        claimerId: user.id,
        status: { in: ["PENDING", "APPROVED"] },
      },
    });

    if (existingClaim) {
      return NextResponse.json(
        { success: false, message: "Anda sudah mengajukan klaim untuk barang ini." },
        { status: 400 }
      );
    }

    const claim = await prisma.claim.create({
      data: {
        reportFoundId,
        reportLostId: reportLostId || null,
        claimerId: user.id,
        verificationAnswer,
        proofPhotoUrl: proofPhotoUrl || null,
        status: "PENDING",
      },
    });

    // Notify the finder
    await prisma.notification.create({
      data: {
        userId: foundReport.reporterId,
        title: "Klaim kepemilikan baru masuk",
        message: `Seseorang telah mengklaim barang temuan "${foundReport.title}" Anda. Silakan periksa detail jawaban verifikasi.`,
      },
    });

    return NextResponse.json(
      {
        success: true,
        claimId: claim.id,
        status: claim.status,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST Claim Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
