import { NextResponse } from "next/server";
import { db } from "@/db";
import { modules, lessons, problems, quizzes, achievements } from "@/db/schema";
import { MODULE_DATA, LESSON_DATA, PROBLEM_DATA, QUIZ_DATA, ACHIEVEMENT_DATA } from "@/lib/seed-data";
import { sql } from "drizzle-orm";

export async function POST() {
  try {
    // Check if already seeded
    const existing = await db.select().from(modules).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ message: "Already seeded" });
    }

    // Seed modules
    for (const m of MODULE_DATA) {
      await db.insert(modules).values({
        number: m.number,
        title: m.title,
        description: m.description,
        icon: m.icon,
        color: m.color,
        totalLessons: m.totalLessons,
        totalXp: m.totalXp,
        isLocked: m.number > 1,
        orderIndex: m.number,
      });
    }

    // Seed lessons
    for (const [modNum, lessonList] of Object.entries(LESSON_DATA)) {
      const mod = await db.select().from(modules).where(sql`${modules.number} = ${parseInt(modNum)}`).limit(1);
      if (mod.length > 0) {
        for (let i = 0; i < lessonList.length; i++) {
          const l = lessonList[i];
          await db.insert(lessons).values({
            moduleId: mod[0].id,
            title: l.title,
            slug: l.slug,
            content: l.content,
            objectives: l.objectives,
            theory: l.theory,
            examples: l.examples,
            commonMistakes: l.commonMistakes,
            bestPractices: l.bestPractices,
            summary: l.summary,
            xpReward: 50,
            orderIndex: i + 1,
          });
        }
      }
    }

    // Seed problems
    for (const p of PROBLEM_DATA) {
      const mod = await db.select().from(modules).where(sql`${modules.number} = ${p.moduleId}`).limit(1);
      if (mod.length > 0) {
        await db.insert(problems).values({
          moduleId: mod[0].id,
          title: p.title,
          description: p.description,
          difficulty: p.difficulty,
          starterCode: p.starterCode,
          solutionCode: p.solutionCode,
          testCases: p.testCases,
          hints: p.hints,
          xpReward: p.xpReward,
          tags: p.tags,
          orderIndex: 0,
        });
      }
    }

    // Seed quizzes
    for (const q of QUIZ_DATA) {
      const mod = await db.select().from(modules).where(sql`${modules.number} = ${q.moduleId}`).limit(1);
      if (mod.length > 0) {
        await db.insert(quizzes).values({
          moduleId: mod[0].id,
          title: q.title,
          questions: q.questions,
          xpReward: q.xpReward,
          passingScore: q.passingScore,
        });
      }
    }

    // Seed achievements
    for (const a of ACHIEVEMENT_DATA) {
      await db.insert(achievements).values({
        name: a.name,
        description: a.description,
        icon: a.icon,
        xpReward: a.xpReward,
        requirement: a.requirement,
      });
    }

    return NextResponse.json({ message: "Seeded successfully" });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Seed failed", details: String(error) }, { status: 500 });
  }
}
