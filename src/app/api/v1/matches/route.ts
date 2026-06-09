import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { triggerMatchingEngine } from "@/lib/matching";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized (Admin only)" },
        { status: 401 }
      );
    }

    const matches = await prisma.match.findMany({
      include: {
        reportLost: {
          include: { reporter: { select: { fullName: true } } },
        },
        reportFound: {
          include: { reporter: { select: { fullName: true } } },
        },
      },
      orderBy: { score: "desc" },
    });

    return NextResponse.json({ matches }, { status: 200 });
  } catch (error: any) {
    console.error("GET Matches Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

// POST trigger matching job for all OPEN reports
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized (Admin only)" },
        { status: 401 }
      );
    }

    // Get all open reports
    const openReports = await prisma.report.findMany({
      where: { status: "OPEN" },
      select: { id: true },
    });

    let matchCountBefore = await prisma.match.count();

    for (const report of openReports) {
      await triggerMatchingEngine(report.id);
    }

    let matchCountAfter = await prisma.match.count();
    let newMatches = matchCountAfter - matchCountBefore;

    return NextResponse.json(
      {
        success: true,
        message: `Matching job executed. Analyzed ${openReports.length} reports. Created ${newMatches} new matches.`,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("POST Trigger Matches Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
