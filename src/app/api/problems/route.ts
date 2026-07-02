import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { problems } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const moduleId = req.nextUrl.searchParams.get("moduleId");
  const difficulty = req.nextUrl.searchParams.get("difficulty");

  try {
    let query = sql`SELECT * FROM problems WHERE 1=1`;
    if (moduleId) query = sql`${query} AND module_id = ${parseInt(moduleId)}`;
    if (difficulty) query = sql`${query} AND difficulty = ${difficulty}`;
    query = sql`${query} ORDER BY order_index ASC, id ASC`;

    const result = await db.execute(query);
    return NextResponse.json({ problems: result.rows });
  } catch (error) {
    console.error("Problems error:", error);
    return NextResponse.json({ problems: [] }, { status: 500 });
  }
}
