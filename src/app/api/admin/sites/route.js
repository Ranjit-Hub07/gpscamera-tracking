import { query } from "../../../lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await query("SELECT * FROM sites ORDER BY name ASC");
    return Response.json(result.rows);
  } catch (err) {
    console.error("Error fetching sites:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, latitude, longitude, radius_meters, address } = await req.json();

  try {
    const result = await query(
      `INSERT INTO sites (name, latitude, longitude, radius_meters, address)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, latitude, longitude, radius_meters || 100, address]
    );
    return Response.json(result.rows[0]);
  } catch (err) {
    console.error("Error creating site:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, name, latitude, longitude, radius_meters, address } = await req.json();

  try {
    const result = await query(
      `UPDATE sites 
       SET name = $1, latitude = $2, longitude = $3, radius_meters = $4, address = $5
       WHERE id = $6
       RETURNING *`,
      [name, latitude, longitude, radius_meters, address, id]
    );
    return Response.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating site:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  try {
    await query("DELETE FROM sites WHERE id = $1", [id]);
    return Response.json({ success: true });
  } catch (err) {
    console.error("Error deleting site:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
