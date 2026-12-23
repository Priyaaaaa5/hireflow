import { PrismaClient } from "@prisma/client";
import { jobs } from "../src/lib/data";
import { hashPassword } from "../src/lib/auth";
const db = new PrismaClient();
async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 10)
    throw new Error(
      "Set SEED_PASSWORD with at least 10 characters before seeding.",
    );
  const user = await db.user.upsert({
    where: { email: "recruiter@hireflow.local" },
    update: {},
    create: {
      name: "Alex Morgan",
      email: "recruiter@hireflow.local",
      role: "RECRUITER",
      passwordHash: hashPassword(password),
    },
  });
  for (const job of jobs) {
    await db.job.upsert({
      where: { id: job.id },
      update: {},
      create: {
        ...job,
        createdAt: new Date(job.createdAt),
        recruiterId: user.id,
      },
    });
  }
  console.log(
    "Seeded jobs. Sign in as recruiter@hireflow.local using your SEED_PASSWORD.",
  );
}
main()
  .catch(() => {
    console.error("Seeding failed. Verify DATABASE_URL and SEED_PASSWORD.");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
