import { test } from "node:test";
import assert from "node:assert/strict";
import { skillMatch, hiringSeries } from "../src/lib/data";
test("activity buckets respect actual timestamps and exclude future records", () => {
  const result = hiringSeries(
    [
      { appliedAt: "2026-11-02" },
      { appliedAt: "2026-12-01" },
      { appliedAt: "2027-01-01" },
    ],
    [{ date: "2026-12-10" }],
    "Last 6 months",
    new Date("2026-12-23T12:00:00"),
  );
  assert.equal(result.length, 6);
  assert.equal(result[4].applications, 1);
  assert.equal(result[5].applications, 1);
  assert.equal(result[5].interviews, 1);
  assert.equal(
    result.reduce((n, x) => n + x.applications, 0),
    2,
  );
});
import {
  jobSchema,
  applicationSchema,
  interviewSchema,
  registrationSchema,
} from "../src/lib/validation";
test("skill matching is case insensitive, ignores duplicate candidate skills, and handles empty roles", () => {
  assert.equal(skillMatch(["React", "TypeScript"], ["react", "REACT"]), 50);
  assert.equal(skillMatch([], ["React"]), 0);
  assert.equal(skillMatch(["React"], ["CSS"]), 0);
});
test("registration prevents privileged roles and short passwords", () => {
  assert.equal(
    registrationSchema.safeParse({
      name: "Alex",
      email: "a@example.com",
      password: "1234567890",
      role: "ADMIN",
    }).success,
    false,
  );
  assert.equal(
    registrationSchema.safeParse({
      name: "Alex",
      email: "a@example.com",
      password: "short",
      role: "RECRUITER",
    }).success,
    false,
  );
});
test("applications need a meaningful resume and skills", () => {
  assert.equal(
    applicationSchema.safeParse({
      jobId: "1",
      name: "Alex",
      resumeText: "short",
      skills: [],
    }).success,
    false,
  );
});
test("meeting links reject active schemes and invalid times", () => {
  const input = {
    applicationId: "1",
    title: "Interview",
    startsAt: "2026-12-25T10:30:00.000Z",
    date: "2026-12-25",
    time: "10:30",
    duration: "30",
    interviewer: "Alex",
    meetingUrl: "javascript:alert(1)",
  };
  assert.equal(interviewSchema.safeParse(input).success, false);
  assert.equal(
    interviewSchema.safeParse({
      ...input,
      meetingUrl: "https://meet.example.com/room",
      time: "25:30",
    }).success,
    false,
  );
  assert.equal(
    interviewSchema.safeParse({
      ...input,
      meetingUrl: "https://meet.example.com/room",
    }).success,
    true,
  );
});
test("jobs reject empty titles and unrecognized states", () => {
  assert.equal(
    jobSchema.safeParse({ title: "", status: "Published" }).success,
    false,
  );
});
