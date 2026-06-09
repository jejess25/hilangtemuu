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

    return NextResponse.json(
      {
        id: user.id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100", // Placeholder
        createdAt: user.createdAt,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Profile GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { fullName, phoneNumber } = await req.json();

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: fullName || user.fullName,
        phoneNumber: phoneNumber || user.phoneNumber,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Profile updated successfully",
        user: {
          id: updatedUser.id,
          fullName: updatedUser.fullName,
          phoneNumber: updatedUser.phoneNumber,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Profile PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
