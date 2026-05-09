import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { query } from "@/app/lib/db";

// GET all users
export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await query("SELECT * FROM users ORDER BY created_at DESC");
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PATCH update user
export async function PATCH(request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, name, email, role, department, phone, work_site_lat, work_site_lng, site_id, department_id } = await request.json();
    
    if (!id) return NextResponse.json({ error: "User ID is required" }, { status: 400 });

    const result = await query(
      "UPDATE users SET name = $1, email = $2, role = $3, department = $4, phone = $5, work_site_lat = $6, work_site_lng = $7, site_id = $8, department_id = $9 WHERE id = $10 RETURNING *",
      [name, email, role, department, phone, work_site_lat, work_site_lng, site_id, department_id, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST create user
export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, email, role, department, phone, site_id } = await request.json();
    
    if (!name || !email) {
      return NextResponse.json({ error: "Name and Email are required" }, { status: 400 });
    }

    const result = await query(
      "INSERT INTO users (name, email, role, department, phone, site_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [name, email, role || "user", department, phone, site_id]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Error creating user:", error);
    // Check for unique constraint violation
    if (error.code === '23505') {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE user
export async function DELETE(request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) return NextResponse.json({ error: "User ID is required" }, { status: 400 });

  try {
    await query("DELETE FROM users WHERE id = $1", [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
