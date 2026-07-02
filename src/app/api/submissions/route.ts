import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { submissions, users, problems } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { problemId, code, output, status, executionTimeMs, passedTests, totalTests } = await req.json();

    const score = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

    const [submission] = await db.insert(submissions).values({
      userId: session.userId,
      problemId,
      code,
      status,
      output,
      executionTimeMs,
      passedTests,
      totalTests,
      score,
    }).returning();

    // Update user stats if problem solved
    if (status === "accepted") {
      const [problem] = await db.select().from(problems).where(sql`${problems.id} = ${problemId}`).limit(1);
      if (problem) {
        await db.execute(sql`
          UPDATE users SET 
            xp = xp + ${problem.xpReward},
            challenges_solved = challenges_solved + 1,
            coins = coins + ${Math.round(problem.xpReward / 2)},
            updated_at = NOW()
          WHERE id = ${session.userId}
        `);

        // Update level based on XP
        const [user] = await db.select().from(users).where(sql`${users.id} = ${session.userId}`).limit(1);
        if (user) {
          const newLevel = Math.floor(user.xp / 500) + 1;
          if (newLevel !== user.level) {
            await db.update(users).set({ level: newLevel }).where(sql`${users.id} = ${session.userId}`);
          }
        }
      }
    }

    return NextResponse.json({ submission });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const problemId = req.nextUrl.searchParams.get("problemId");
    let query;
    if (problemId) {
      query = sql`SELECT * FROM submissions WHERE user_id = ${session.userId} AND problem_id = ${parseInt(problemId)} ORDER BY created_at DESC LIMIT 20`;
    } else {
      query = sql`SELECT * FROM submissions WHERE user_id = ${session.userId} ORDER BY created_at DESC LIMIT 50`;
    }

    const result = await db.execute(query);
    return NextResponse.json({ submissions: result.rows });
  } catch (error) {
    console.error("Get submissions error:", error);
    return NextResponse.json({ submissions: [] }, { status: 500 });
  }
}
