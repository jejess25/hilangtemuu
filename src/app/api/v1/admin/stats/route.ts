import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const [
      totalUsers,
      totalReports,
      openReports,
      matchedReports,
      resolvedReports,
      totalClaims,
      pendingClaims,
      totalMatches,
    ] = await prisma.$transaction([
      prisma.user.count(),
      prisma.report.count(),
      prisma.report.count({ where: { status: "OPEN" } }),
      prisma.report.count({ where: { status: "MATCHED" } }),
      prisma.report.count({ where: { status: "RESOLVED" } }),
      prisma.claim.count(),
      prisma.claim.count({ where: { status: "PENDING" } }),
      prisma.match.count(),
    ]);

    // Recent reports
    const recentReports = await prisma.report.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        reporter: {
          select: { fullName: true, email: true },
        },
      },
    });

    // Recent claims
    const recentClaims = await prisma.claim.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        claimer: {
          select: { fullName: true, email: true },
        },
        reportFound: {
          select: { title: true },
        },
      },
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalReports,
        openReports,
        matchedReports,
        resolvedReports,
        totalClaims,
        pendingClaims,
        totalMatches,
      },
      recentReports: recentReports.map((r) => ({
        ...r,
        photoUrls: r.photoUrls ? r.photoUrls.split(",") : [],
      })),
      recentClaims,
    });
  } catch (error: any) {
    console.error("Admin Stats Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
