import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  timestamp,
  jsonb,
  varchar,
  pgEnum,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["student", "teacher", "admin"]);
export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard", "expert", "legendary"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").default("student").notNull(),
  avatarUrl: text("avatar_url"),
  xp: integer("xp").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  coins: integer("coins").default(0).notNull(),
  streak: integer("streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  challengesSolved: integer("challenges_solved").default(0).notNull(),
  lessonsCompleted: integer("lessons_completed").default(0).notNull(),
  accuracy: integer("accuracy").default(0).notNull(),
  totalTimeMinutes: integer("total_time_minutes").default(0).notNull(),
  lastActiveAt: timestamp("last_active_at"),
  emailVerified: boolean("email_verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const modules = pgTable("modules", {
  id: serial("id").primaryKey(),
  number: integer("number").notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 10 }).notNull(),
  color: varchar("color", { length: 50 }).notNull(),
  totalLessons: integer("total_lessons").default(0).notNull(),
  totalXp: integer("total_xp").default(0).notNull(),
  isLocked: boolean("is_locked").default(true).notNull(),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  moduleId: integer("module_id").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull(),
  content: text("content").notNull(),
  objectives: jsonb("objectives").$type<string[]>().default([]),
  theory: text("theory"),
  examples: jsonb("examples").$type<{ code: string; explanation: string }[]>().default([]),
  commonMistakes: jsonb("common_mistakes").$type<string[]>().default([]),
  bestPractices: jsonb("best_practices").$type<string[]>().default([]),
  summary: text("summary"),
  xpReward: integer("xp_reward").default(50).notNull(),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const problems = pgTable("problems", {
  id: serial("id").primaryKey(),
  moduleId: integer("module_id").notNull(),
  lessonId: integer("lesson_id"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  difficulty: difficultyEnum("difficulty").default("easy").notNull(),
  starterCode: text("starter_code").notNull(),
  solutionCode: text("solution_code").notNull(),
  testCases: jsonb("test_cases").$type<{ input: string; expectedOutput: string; isHidden: boolean }[]>().default([]),
  hints: jsonb("hints").$type<string[]>().default([]),
  xpReward: integer("xp_reward").default(25).notNull(),
  tags: jsonb("tags").$type<string[]>().default([]),
  orderIndex: integer("order_index").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  moduleId: integer("module_id").notNull(),
  lessonId: integer("lesson_id"),
  title: varchar("title", { length: 255 }).notNull(),
  questions: jsonb("questions").$type<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[]>().default([]),
  xpReward: integer("xp_reward").default(30).notNull(),
  passingScore: integer("passing_score").default(70).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  problemId: integer("problem_id").notNull(),
  code: text("code").notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  output: text("output"),
  executionTimeMs: integer("execution_time_ms"),
  memoryUsageKb: integer("memory_usage_kb"),
  passedTests: integer("passed_tests").default(0).notNull(),
  totalTests: integer("total_tests").default(0).notNull(),
  score: integer("score").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  moduleId: integer("module_id").notNull(),
  lessonId: integer("lesson_id"),
  completed: boolean("completed").default(false).notNull(),
  score: integer("score").default(0).notNull(),
  timeSpentMinutes: integer("time_spent_minutes").default(0).notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 10 }).notNull(),
  xpReward: integer("xp_reward").default(100).notNull(),
  requirement: jsonb("requirement").$type<{ type: string; value: number }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  achievementId: integer("achievement_id").notNull(),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
});

export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  moduleId: integer("module_id"),
  certificateId: varchar("certificate_id", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  issuedAt: timestamp("issued_at").defaultNow().notNull(),
  verificationUrl: text("verification_url"),
});

export const savedCode = pgTable("saved_code", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  problemId: integer("problem_id"),
  lessonId: integer("lesson_id"),
  code: text("code").notNull(),
  label: varchar("label", { length: 255 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyActivity = pgTable("daily_activity", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: varchar("date", { length: 10 }).notNull(),
  xpEarned: integer("xp_earned").default(0).notNull(),
  problemsSolved: integer("problems_solved").default(0).notNull(),
  timeSpentMinutes: integer("time_spent_minutes").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
