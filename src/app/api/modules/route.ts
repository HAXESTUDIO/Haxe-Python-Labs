import { NextResponse } from "next/server";
import { db } from "@/db";
import { modules } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    const allModules = await db.select().from(modules).orderBy(sql`${modules.orderIndex} ASC`);
    return NextResponse.json({ modules: allModules });
  } catch (error) {
    console.error("Modules error:", error);
    return NextResponse.json({ modules: [] }, { status: 500 });
  }
}
