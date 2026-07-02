import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { userProgress, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { moduleId, lessonId, completed, score, timeSpentMinutes } = await req.json();

    // Check existing progress
    const existing = await db.execute(
      sql`SELECT * FROM user_progress WHERE user_id = ${session.userId} AND module_id = ${moduleId} AND lesson_id = ${lessonId || null} LIMIT 1`
    );

    if (existing.rows.length > 0) {
      await db.execute(
        sql`UPDATE user_progress SET completed = ${completed}, score = ${score || 0}, time_spent_minutes = time_spent_minutes + ${timeSpentMinutes || 0}, completed_at = ${completed ? new Date() : null} WHERE user_id = ${session.userId} AND module_id = ${moduleId} AND lesson_id = ${lessonId || null}`
      );
    } else {
      await db.insert(userProgress).values({
        userId: session.userId,
        moduleId,
        lessonId: lessonId || null,
        completed: completed || false,
        score: score || 0,
        timeSpentMinutes: timeSpentMinutes || 0,
        completedAt: completed ? new Date() : null,
      });
    }

    // Update user stats
    if (completed && lessonId) {
      await db.execute(sql`
        UPDATE users SET 
          lessons_completed = lessons_completed + 1,
          xp = xp + 50,
          total_time_minutes = total_time_minutes + ${timeSpentMinutes || 0},
          updated_at = NOW()
        WHERE id = ${session.userId}
      `);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Progress error:", error);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await db.execute(
      sql`SELECT * FROM user_progress WHERE user_id = ${session.userId} ORDER BY created_at DESC`
    );

    return NextResponse.json({ progress: result.rows });
  } catch (error) {
    console.error("Get progress error:", error);
    return NextResponse.json({ progress: [] }, { status: 500 });
  }
}
