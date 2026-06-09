import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { triggerMatchingEngine } from "@/lib/matching";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // LOST or FOUND
    const category = searchParams.get("category");
    const q = searchParams.get("q"); // Search query
    const status = searchParams.get("status") || "OPEN";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const whereClause: any = {
      status: status,
    };

    if (type) {
      whereClause.type = type;
    }

    if (category) {
      whereClause.categoryId = category;
    }

    if (q) {
      whereClause.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { location: { contains: q } },
      ];
    }

    const [reports, totalItems] = await prisma.$transaction([
      prisma.report.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          reporter: {
            select: {
              fullName: true,
              email: true,
            },
          },
        },
      }),
      prisma.report.count({ where: whereClause }),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    // Map photoUrls back into an array for client ease
    const formattedReports = reports.map((r) => ({
      ...r,
      photoUrls: r.photoUrls ? r.photoUrls.split(",") : [],
    }));

    return NextResponse.json(
      {
        data: formattedReports,
        pagination: {
          page,
          totalPages,
          totalItems,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("GET Reports Error:", error);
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

    const {
      type,
      title,
      description,
      categoryId,
      location,
      dateEvent,
      photoUrls,
      verificationQuestion,
    } = await req.json();

    if (!type || !title || !description || !categoryId || !location || !dateEvent) {
      return NextResponse.json(
        { success: false, message: "Field wajib harus diisi." },
        { status: 400 }
      );
    }

    // Convert photoUrls array to comma-separated string
    const photosStr = Array.isArray(photoUrls) ? photoUrls.join(",") : "";

    const report = await prisma.report.create({
      data: {
        type,
        reporterId: user.id,
        title,
        description,
        categoryId,
        location,
        dateEvent: new Date(dateEvent),
        status: "OPEN",
        photoUrls: photosStr,
        verificationQuestion: type === "FOUND" ? verificationQuestion : null,
      },
    });

    // Trigger Matching Engine asynchronously
    // In Next.js App Router route handlers, we can just run it without await to let it run in background
    triggerMatchingEngine(report.id).catch(err => console.error("Async matching error:", err));

    return NextResponse.json(
      {
        success: true,
        reportId: report.id,
        status: report.status,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST Report Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
