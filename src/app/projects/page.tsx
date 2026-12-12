import type { Metadata } from "next";
import ProjectsClient from "./ProjectsClient";
import ContactBand from "@/components/ContactBand";
import { getDynamicProjects } from "@/lib/projectsApi";
import type { ProjectServiceType } from "./project-data";

export const metadata: Metadata = {
  title: "Projects | EICAD Group",
  description:
    "Homes, clinics, hotels and shops designed, built or renovated by EICAD Group in Tunisia and abroad.",
};

export const dynamic = "force-dynamic";

const SERVICES: ProjectServiceType[] = ["architecture", "interior", "construction", "renovation"];

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [{ service }, initialProjects] = await Promise.all([searchParams, getDynamicProjects()]);
  const initialService = SERVICES.includes(service as ProjectServiceType)
    ? (service as ProjectServiceType)
    : "all";

  return (
    <ProjectsClient
      initialProjects={initialProjects}
      initialService={initialService}
      contactBand={
        <ContactBand
          title="Have a project like these in mind?"
          text="Tell us about your site, your budget and how you want to use the space. We reply within one working day."
        />
      }
    />
  );
}
