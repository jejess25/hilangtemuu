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

    const claim = await prisma.claim.findUnique({
      where: { id },
      include: {
        reportFound: true,
        reportLost: true,
      },
    });

    if (!claim) {
      return NextResponse.json(
        { success: false, message: "Klaim tidak ditemukan." },
        { status: 404 }
      );
    }

    // Access control: only the Finder (reporter of the FOUND report) or Admin can update status
    if (claim.reportFound.reporterId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const { status, note } = await req.json(); // status: APPROVED or REJECTED or COMPLETED

    if (!["APPROVED", "REJECTED", "COMPLETED"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Status tidak valid." },
        { status: 400 }
      );
    }

    const updatedClaim = await prisma.claim.update({
      where: { id },
      data: { status },
    });

    if (status === "APPROVED") {
      // Update report found and lost statuses to MATCHED
      await prisma.report.update({
        where: { id: claim.reportFoundId },
        data: { status: "MATCHED" },
      });

      if (claim.reportLostId) {
        await prisma.report.update({
          where: { id: claim.reportLostId },
          data: { status: "MATCHED" },
        });
      }

      // Notify owner
      await prisma.notification.create({
        data: {
          userId: claim.claimerId,
          title: "Klaim barang disetujui!",
          message: `Klaim Anda untuk barang "${claim.reportFound.title}" telah disetujui. Ruang chat internal kini telah dibuka. ${note ? `Catatan penemu: "${note}"` : ""}`,
        },
      });
    } else if (status === "REJECTED") {
      // Notify owner
      await prisma.notification.create({
        data: {
          userId: claim.claimerId,
          title: "Klaim barang ditolak",
          message: `Klaim Anda untuk barang "${claim.reportFound.title}" ditolak. ${note ? `Alasan penolak: "${note}"` : ""}`,
        },
      });
    } else if (status === "COMPLETED") {
      // Handover finished! Resolve both reports
      await prisma.report.update({
        where: { id: claim.reportFoundId },
        data: { status: "RESOLVED" },
      });

      if (claim.reportLostId) {
        await prisma.report.update({
          where: { id: claim.reportLostId },
          data: { status: "RESOLVED" },
        });
      }

      // Notify both parties
      await prisma.notification.createMany({
        data: [
          {
            userId: claim.claimerId,
            title: "Transaksi Selesai",
            message: `Proses serah terima untuk barang "${claim.reportFound.title}" telah selesai. Terima kasih telah menggunakan HilangTemu!`,
          },
          {
            userId: claim.reportFound.reporterId,
            title: "Transaksi Selesai",
            message: `Proses serah terima barang "${claim.reportFound.title}" telah diselesaikan. Terima kasih telah berbuat jujur!`,
          },
        ],
      });
    }

    return NextResponse.json({
      success: true,
      claimId: updatedClaim.id,
      newStatus: updatedClaim.status,
    }, { status: 200 });
  } catch (error: any) {
    console.error("Claim Status PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
