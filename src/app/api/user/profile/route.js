import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { query } from "@/app/lib/db";

export async function PATCH(req) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { lat, lng } = await req.json();
    
    if (lat === undefined || lng === undefined) {
      return NextResponse.json({ error: "Coordinates are required" }, { status: 400 });
    }

    const result = await query(`
      UPDATE users 
      SET work_site_lat = $1, work_site_lng = $2 
      WHERE id = $3 
      RETURNING *
    `, [lat, lng, session.user.id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ 
      message: "Preferred location updated successfully",
      user: result.rows[0]
    });
  } catch (error) {
    console.error("Error updating preferred location:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
