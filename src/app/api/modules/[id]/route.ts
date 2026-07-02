import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { modules, lessons, problems, quizzes } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const moduleId = parseInt(id);

    const [mod] = await db.select().from(modules).where(sql`${modules.id} = ${moduleId}`).limit(1);
    if (!mod) {
      return NextResponse.json({ error: "Module not found" }, { status: 404 });
    }

    const moduleLessons = await db.select().from(lessons).where(sql`${lessons.moduleId} = ${moduleId}`).orderBy(sql`${lessons.orderIndex} ASC`);
    const moduleProblems = await db.select().from(problems).where(sql`${problems.moduleId} = ${moduleId}`);
    const moduleQuizzes = await db.select().from(quizzes).where(sql`${quizzes.moduleId} = ${moduleId}`);

    return NextResponse.json({
      module: mod,
      lessons: moduleLessons,
      problems: moduleProblems,
      quizzes: moduleQuizzes,
    });
  } catch (error) {
    console.error("Module error:", error);
    return NextResponse.json({ error: "Failed to fetch module" }, { status: 500 });
  }
}
