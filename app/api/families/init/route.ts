import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createFamily, getFamilyByOwner, getFamilyByMember } from "@/actions/families";

/**
 * Initialize family for new user
 * Called automatically after user sync
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user already has a family (as owner or member)
    const ownerResult = await getFamilyByOwner(userId);
    if (ownerResult.success && ownerResult.family) {
      return NextResponse.json({
        success: true,
        family: ownerResult.family,
        message: "Family already exists as owner",
      });
    }

    const memberResult = await getFamilyByMember(userId);
    if (memberResult.success && memberResult.family) {
      return NextResponse.json({
        success: true,
        family: memberResult.family,
        message: "Family already exists as member",
      });
    }

    // Create new family for user
    const result = await createFamily({
      name: "우리 가족",
      owner_clerk_id: userId,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      family: result.family,
      message: "Family created successfully",
    });
  } catch (error) {
    console.error("Family init error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
