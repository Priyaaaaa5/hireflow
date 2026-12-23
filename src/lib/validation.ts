import { z } from "zod";
export const jobSchema = z.object({
  title: z.string().trim().min(3).max(120),
  department: z.string().min(2).max(80),
  location: z.string().min(2).max(120),
  type: z.enum(["Full-time", "Part-time", "Contract"]),
  salary: z.string().min(2).max(80),
  description: z.string().min(30).max(10000),
  skills: z.array(z.string().trim().min(1).max(80)).min(1).max(30),
  status: z.enum(["Open", "Draft", "Closed"]),
});
export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z.string().min(10).max(128),
  role: z.enum(["RECRUITER", "CANDIDATE"]),
});
export const applicationSchema = z.object({
  jobId: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  resumeText: z.string().min(50).max(20000),
  skills: z.array(z.string().trim().min(1).max(80)).min(1).max(50),
});
export const interviewSchema = z.object({
  applicationId: z.string().min(1),
  title: z.string().trim().min(3).max(100),
  startsAt: z.iso.datetime(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  duration: z.enum(["30", "45", "60"]),
  interviewer: z.string().min(2).max(100),
  meetingUrl: z
    .union([
      z.literal(""),
      z
        .url()
        .refine(
          (v) => v.startsWith("https://"),
          "Meeting links must use HTTPS",
        ),
    ])
    .default(""),
});
