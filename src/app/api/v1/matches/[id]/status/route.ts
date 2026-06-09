import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function PUT(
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

    const { action } = await req.json(); // Opsi: CONFIRM, DECLINE

    if (!action || !["CONFIRM", "DECLINE"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Aksi tidak valid." },
        { status: 400 }
      );
    }

    const matchObj = await prisma.match.findUnique({
      where: { id },
      include: {
        reportLost: true,
        reportFound: true,
      },
    });

    if (!matchObj) {
      return NextResponse.json(
        { success: false, message: "Pencocokan tidak ditemukan." },
        { status: 404 }
      );
    }

    // Access control: only the owner of the lost report, finder of found report, or admin can update status
    const isLostOwner = matchObj.reportLost.reporterId === user.id;
    const isFoundFinder = matchObj.reportFound.reporterId === user.id;
    const isAdmin = user.role === "ADMIN";

    if (!isLostOwner && !isFoundFinder && !isAdmin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const newStatus = action === "CONFIRM" ? "CONFIRMED" : "REJECTED";

    const updatedMatch = await prisma.match.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });

    // If CONFIRMED, create a Claim automatically to start chat room!
    if (newStatus === "CONFIRMED") {
      // Check if claim already exists
      const existingClaim = await prisma.claim.findFirst({
        where: {
          reportFoundId: matchObj.reportFoundId,
          reportLostId: matchObj.reportLostId,
        },
      });

      if (!existingClaim) {
        // Create an approved claim immediately since both parties confirmed the match!
        const claim = await prisma.claim.create({
          data: {
            reportFoundId: matchObj.reportFoundId,
            reportLostId: matchObj.reportLostId,
            claimerId: matchObj.reportLost.reporterId,
            verificationAnswer: "Kecocokan otomatis telah dikonfirmasi oleh kedua belah pihak.",
            status: "APPROVED",
          },
        });

        // Update report status to MATCHED
        await prisma.report.update({
          where: { id: matchObj.reportFoundId },
          data: { status: "MATCHED" },
        });

        await prisma.report.update({
          where: { id: matchObj.reportLostId },
          data: { status: "MATCHED" },
        });

        // Notify both parties
        await prisma.notification.createMany({
          data: [
            {
              userId: matchObj.reportLost.reporterId,
              title: "Kecocokan barang terkonfirmasi!",
              message: `Pencocokan barang "${matchObj.reportLost.title}" dengan "${matchObj.reportFound.title}" telah disetujui. Silakan berkomunikasi melalui chat.`,
            },
            {
              userId: matchObj.reportFound.reporterId,
              title: "Kecocokan barang terkonfirmasi!",
              message: `Pencocokan barang temuan "${matchObj.reportFound.title}" dengan "${matchObj.reportLost.title}" telah disetujui. Silakan berkomunikasi melalui chat.`,
            },
          ],
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        matchId: updatedMatch.id,
        status: updatedMatch.status,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Match Status PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
