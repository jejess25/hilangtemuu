import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(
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
      },
    });

    if (!claim) {
      return NextResponse.json(
        { success: false, message: "Klaim tidak ditemukan." },
        { status: 404 }
      );
    }

    // Only claimer can update their verification answers
    if (claim.claimerId !== user.id) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const { additionalAnswer } = await req.json();

    if (!additionalAnswer) {
      return NextResponse.json(
        { success: false, message: "Jawaban verifikasi tidak boleh kosong." },
        { status: 400 }
      );
    }

    const updatedVerificationAnswer = `${claim.verificationAnswer}\n[Update]: ${additionalAnswer}`;

    await prisma.claim.update({
      where: { id },
      data: {
        verificationAnswer: updatedVerificationAnswer,
      },
    });

    // Notify the finder about the update
    await prisma.notification.create({
      data: {
        userId: claim.reportFound.reporterId,
        title: "Jawaban verifikasi klaim diperbarui",
        message: `Klaim atas barang "${claim.reportFound.title}" telah diperbarui dengan informasi verifikasi tambahan.`,
      },
    });

    return NextResponse.json(
      { success: true, message: "Verification info updated successfully" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Claim Verify POST Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
