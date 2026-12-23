import Workspace from "@/components/workspace";
import { notFound } from "next/navigation";
const routes = [
  "",
  "jobs",
  "candidates",
  "pipeline",
  "interviews",
  "analytics",
  "settings",
  "portal",
  "login",
  "register",
];
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const path = slug?.join("/") || "";
  if (!routes.includes(path)) notFound();
  return <Workspace page={path || "overview"} />;
}
