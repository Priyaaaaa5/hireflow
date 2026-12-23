import { test, expect, type APIRequestContext } from "@playwright/test";
test("live recruitment lifecycle enforces sessions, roles, record ownership, and database constraints", async ({
  playwright,
  request,
}) => {
  expect((await (await request.get("/api/health")).json()).mode).toBe("live");
  const stamp = Date.now();
  async function account(
    name: string,
    role: "RECRUITER" | "CANDIDATE",
  ): Promise<{ client: APIRequestContext; id: string; email: string }> {
    const email = `${name.toLowerCase()}.${stamp}@example.com`;
    const response = await request.post("/api/auth/register", {
      data: { name, email, password: "integration-test-password-unique", role },
    });
    expect(response.status(), await response.text()).toBe(201);
    const cookie = response.headers()["set-cookie"];
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=lax");
    expect(cookie).toContain("Secure");
    const client = await playwright.request.newContext({
      baseURL: "http://127.0.0.1:3001",
      extraHTTPHeaders: { Cookie: cookie.split(";")[0] },
    });
    return { client, id: (await response.json()).user.id, email };
  }
  const recruiter = await account("Recruiter", "RECRUITER"),
    stranger = await account("Stranger", "RECRUITER"),
    candidate = await account("Candidate", "CANDIDATE");
  try {
    const session = await recruiter.client.get("/api/auth/session");
    expect((await session.json()).user.id).toBe(recruiter.id);
    const badLogin = await request.post("/api/auth/login", {
      data: { email: recruiter.email, password: "incorrect-password" },
    });
    expect(badLogin.status()).toBe(401);
    const login = await request.post("/api/auth/login", {
      data: {
        email: recruiter.email,
        password: "integration-test-password-unique",
      },
    });
    expect(login.status()).toBe(200);
    const payload = {
      title: "Integration Frontend Engineer",
      department: "Engineering",
      location: "Remote",
      type: "Full-time",
      salary: "$140k - $180k",
      status: "Open",
      description:
        "Build accessible and thoughtful interfaces with a collaborative team of product engineers.",
      skills: ["React", "TypeScript"],
    };
    expect(
      (await candidate.client.post("/api/jobs", { data: payload })).status(),
    ).toBe(403);
    const create = await recruiter.client.post("/api/jobs", { data: payload });
    expect(create.status(), await create.text()).toBe(201);
    const job = (await create.json()).job;
    expect(
      (
        await stranger.client.patch(`/api/jobs/${job.id}`, {
          data: { title: "Hijacked" },
        })
      ).status(),
    ).toBe(404);
    expect(
      (await (await stranger.client.get("/api/jobs")).json()).jobs,
    ).toHaveLength(0);
    expect(
      (await (await candidate.client.get("/api/jobs")).json()).jobs.some(
        (j: { id: string }) => j.id === job.id,
      ),
    ).toBe(true);
    const applicationPayload = {
      jobId: job.id,
      name: "Candidate Lee",
      resumeText:
        "Frontend engineer with several years of professional React experience building accessible product interfaces with distributed teams.",
      skills: ["React"],
    };
    const apply = await candidate.client.post("/api/applications", {
      data: applicationPayload,
    });
    expect(apply.status(), await apply.text()).toBe(201);
    const application = (await apply.json()).application;
    expect(
      (
        await candidate.client.post("/api/applications", {
          data: applicationPayload,
        })
      ).status(),
    ).toBe(409);
    expect(
      (
        await candidate.client.patch(`/api/applications/${application.id}`, {
          data: { stage: "Hired" },
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await stranger.client.patch(`/api/applications/${application.id}`, {
          data: { stage: "Hired" },
        })
      ).status(),
    ).toBe(404);
    expect(
      (
        await recruiter.client.patch(`/api/applications/${application.id}`, {
          data: { stage: "Interview" },
        })
      ).status(),
    ).toBe(200);
    const workspace = await (
      await recruiter.client.get("/api/workspace")
    ).json();
    expect(workspace.candidates).toHaveLength(1);
    expect(workspace.candidates[0].score).toBe(50);
    expect(workspace.candidates[0].stage).toBe("Interview");
    expect(workspace.candidates[0].passwordHash).toBeUndefined();
    const mine = await (await candidate.client.get("/api/applications")).json();
    expect(mine.applications).toHaveLength(1);
    expect(mine.applications[0].stage).toBe("Interview");
    const startsAt = new Date(Date.now() + 86400000).toISOString();
    const interviewPayload = {
      applicationId: application.id,
      title: "Technical conversation",
      date: startsAt.slice(0, 10),
      time: startsAt.slice(11, 16),
      startsAt,
      duration: "45",
      interviewer: "Recruiter",
      meetingUrl: "https://meet.example.com/interview",
    };
    expect(
      (
        await stranger.client.post("/api/interviews", {
          data: interviewPayload,
        })
      ).status(),
    ).toBe(404);
    const scheduled = await recruiter.client.post("/api/interviews", {
      data: interviewPayload,
    });
    expect(scheduled.status(), await scheduled.text()).toBe(201);
    const interview = (await scheduled.json()).interview;
    expect(interview.startsAt).toBe(startsAt);
    expect(
      (
        await stranger.client.delete(`/api/interviews/${interview.id}`)
      ).status(),
    ).toBe(404);
    expect(
      (
        await recruiter.client.delete(`/api/interviews/${interview.id}`)
      ).status(),
    ).toBe(200);
    expect(
      (
        await recruiter.client.post("/api/ai/parse-resume", {
          data: { jobId: job.id, text: applicationPayload.resumeText },
        })
      ).status(),
    ).toBe(503);
    expect(
      (
        await recruiter.client.post("/api/jobs", {
          data: payload,
          headers: { Origin: "https://untrusted.example" },
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await recruiter.client.patch("/api/auth/profile", {
          data: { name: "Updated Recruiter" },
        })
      ).status(),
    ).toBe(200);
    expect(
      (await recruiter.client.delete(`/api/jobs/${job.id}`)).status(),
    ).toBe(200);
    expect(
      (await (await candidate.client.get("/api/applications")).json())
        .applications,
    ).toHaveLength(0);
  } finally {
    await recruiter.client.dispose();
    await stranger.client.dispose();
    await candidate.client.dispose();
  }
});
