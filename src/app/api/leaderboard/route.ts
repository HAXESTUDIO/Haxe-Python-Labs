import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.execute(
      sql`SELECT id, name, xp, level, streak, challenges_solved, lessons_completed FROM users WHERE role = 'student' ORDER BY xp DESC LIMIT 50`
    );
    return NextResponse.json({ leaderboard: result.rows });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ leaderboard: [] }, { status: 500 });
  }
}
