import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { query } from "@/app/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await query(`
      SELECT * FROM attendance_logs 
      WHERE user_id = $1 
      ORDER BY timestamp DESC 
      LIMIT 10
    `, [session.user.id]);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Error fetching user logs:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, lat, lng, site, device_info, photo, address } = await req.json();

    if (lat === null || lat === undefined || lng === null || lng === undefined) {
      return NextResponse.json({ error: "GPS coordinates are required" }, { status: 400 });
    }
    
    const result = await query(`
      INSERT INTO attendance_logs (user_id, type, latitude, longitude, site, device_info, verification_image_url, address)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [session.user.id, type || 'entry', lat, lng, site || 'Main Site', device_info || 'Mobile App', photo || '', address || '']);
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Error saving user log:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
