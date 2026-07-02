import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { problems } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [problem] = await db.select().from(problems).where(sql`${problems.id} = ${parseInt(id)}`).limit(1);
    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }
    return NextResponse.json({ problem });
  } catch (error) {
    console.error("Problem error:", error);
    return NextResponse.json({ error: "Failed to fetch problem" }, { status: 500 });
  }
}
