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

    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, message: "Laporan tidak ditemukan." },
        { status: 404 }
      );
    }

    const matches = await prisma.match.findMany({
      where: {
        OR: [{ reportLostId: id }, { reportFoundId: id }],
      },
      include: {
        reportLost: {
          include: {
            reporter: {
              select: { fullName: true },
            },
          },
        },
        reportFound: {
          include: {
            reporter: {
              select: { fullName: true },
            },
          },
        },
      },
      orderBy: { score: "desc" },
    });

    const potentialMatches = matches.map((m) => {
      const isLostReport = m.reportLostId === id;
      const matchedReport = isLostReport ? m.reportFound : m.reportLost;

      return {
        matchId: m.id,
        matchedReport: {
          id: matchedReport.id,
          type: matchedReport.type,
          title: matchedReport.title,
          description: matchedReport.description,
          location: matchedReport.location,
          photoUrls: matchedReport.photoUrls ? matchedReport.photoUrls.split(",") : [],
          reporterName: matchedReport.reporter.fullName,
        },
        matchingScore: m.score,
        status: m.status,
        reasons: [
          "Kategori sama",
          m.score >= 80 ? "Kemiripan teks tinggi" : "Kemiripan teks sedang",
          "Lokasi berdekatan",
        ],
      };
    });

    return NextResponse.json(
      {
        reportId: id,
        potentialMatches,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("GET Matches Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
