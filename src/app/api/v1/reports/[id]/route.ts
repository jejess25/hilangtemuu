import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        reporter: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phoneNumber: true,
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, message: "Laporan tidak ditemukan." },
        { status: 404 }
      );
    }

    const formattedReport = {
      ...report,
      photoUrls: report.photoUrls ? report.photoUrls.split(",") : [],
    };

    return NextResponse.json(formattedReport, { status: 200 });
  } catch (error: any) {
    console.error("GET Report Detail Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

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

    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, message: "Laporan tidak ditemukan." },
        { status: 404 }
      );
    }

    // Only creator or admin can update
    if (report.reporterId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const { title, description, categoryId, location, dateEvent, status } = await req.json();

    const updated = await prisma.report.update({
      where: { id },
      data: {
        title: title || report.title,
        description: description || report.description,
        categoryId: categoryId || report.categoryId,
        location: location || report.location,
        dateEvent: dateEvent ? new Date(dateEvent) : report.dateEvent,
        status: status || report.status,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Report updated successfully",
        report: updated,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PUT Report Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    if (report.reporterId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    // Instead of deleting, we archive/close the report for audit trail
    await prisma.report.update({
      where: { id },
      data: { status: "CLOSED" },
    });

    return NextResponse.json(
      { success: true, message: "Report cancelled and archived" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("DELETE Report Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
