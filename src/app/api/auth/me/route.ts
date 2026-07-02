import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const [user] = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      xp: users.xp,
      level: users.level,
      coins: users.coins,
      streak: users.streak,
      longestStreak: users.longestStreak,
      challengesSolved: users.challengesSolved,
      lessonsCompleted: users.lessonsCompleted,
      accuracy: users.accuracy,
      totalTimeMinutes: users.totalTimeMinutes,
      createdAt: users.createdAt,
    }).from(users).where(sql`${users.id} = ${session.userId}`).limit(1);

    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}
