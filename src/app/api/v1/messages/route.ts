import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { claimId, text } = await req.json();

    if (!claimId || !text) {
      return NextResponse.json(
        { success: false, message: "Claim ID dan pesan harus diisi." },
        { status: 400 }
      );
    }

    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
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

    // Access check: Only the claimer or the found report author can chat
    const isClaimer = claim.claimerId === user.id;
    const isFinder = claim.reportFound.reporterId === user.id;

    if (!isClaimer && !isFinder) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    // Chat is only enabled if the claim is APPROVED or COMPLETED
    if (claim.status !== "APPROVED" && claim.status !== "COMPLETED") {
      return NextResponse.json(
        { success: false, message: "Chat belum dibuka untuk klaim ini." },
        { status: 400 }
      );
    }

    const message = await prisma.message.create({
      data: {
        claimId,
        senderId: user.id,
        text,
      },
    });

    // Notify the recipient
    const recipientId = isClaimer ? claim.reportFound.reporterId : claim.claimerId;
    await prisma.notification.create({
      data: {
        userId: recipientId,
        title: `Pesan baru dari ${user.fullName}`,
        message: text.length > 50 ? `${text.substring(0, 50)}...` : text,
      },
    });

    return NextResponse.json(
      {
        success: true,
        messageId: message.id,
        sentAt: message.sentAt,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST Message Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
