import { getEducation, getExperience, getProjects } from "./content";
import type { ImageMetadata } from "astro";
import { formatDuration, formatRange, monthsBetween } from "./dates";

export type LaneKey = "edu" | "int" | "cam" | "prj";

export interface CampusEntry {
  id: string;
  short: string;
  title: string;
  place: string;
  start: string;
  end: string;
  dates: string;
  duration: string;
  summary: string;
  points?: string[];
  thesis?: string;
  tools?: string[];
  figure?: { src: ImageMetadata; alt: string };
  link?: { href: string; label: string };
}
interface Lane {
  key: LaneKey;
  name: string;
  items: CampusEntry[];
}

/** Roles up to this month belong to the campus years; later ones stay on Experience. */
const CAMPUS_UNTIL = "2025-09";

/** Education, internships, campus roles and campus projects, as lanes of dated entries (oldest first). */
export async function getCampusYears() {
  const education = await getEducation();
  const roles = (await getExperience()).filter((e) => e.end !== "present" && e.end <= CAMPUS_UNTIL);
  const projects = (await getProjects()).filter((p) => p.data.kind === "academic" && p.data.end);
  const exchange = education.find((e) => e.kind === "exchange");

  const entry = <T extends { start: string; end: string }>(e: T) => ({ ...e, dates: formatRange(e.start, e.end), duration: formatDuration(e.start, e.end) });
  const fromRole = (r: (typeof roles)[number]) =>
    entry({
      id: r.id,
      short: r.short ?? r.role,
      title: r.role,
      place: `${r.org}, ${r.place}`,
      start: r.start,
      end: r.end,
      // The exchange and its research internship are one entry; education.yaml has the plainer sentence.
      summary: exchange && r.start === exchange.start && r.type === "internship" ? exchange.summary : r.summary,
      points: r.points,
      tools: r.tags,
    });

  const lanes: Lane[] = ([
    {
      key: "edu",
      name: "Education",
      items: education.filter((e) => e.kind !== "exchange").map((e) => entry({ ...e, short: e.short ?? e.title })),
    },
    { key: "int", name: "Internships and project work", items: roles.filter((r) => r.type !== "campus").map(fromRole) },
    { key: "cam", name: "Campus roles", items: roles.filter((r) => r.type === "campus").map(fromRole) },
    {
      key: "prj",
      name: "Campus projects",
      items: projects.map(({ id, data: p }) =>
        entry({
          id,
          short: p.short,
          title: p.title,
          place: p.context,
          start: p.start,
          end: p.end as string,
          summary: p.blurb,
          points: [p.approach, p.result],
          tools: p.stack,
          figure: p.figures[0],
          link: { href: `projects/${id}/`, label: "Read the project" },
        }),
      ),
    },
  ] as Lane[]).map((l) => ({ ...l, items: [...l.items].sort((a, b) => a.start.localeCompare(b.start)) }));

  const all = lanes.flatMap((l) => l.items);
  const first = all.map((i) => i.start).sort()[0];
  const last = all.map((i) => i.end).sort().at(-1)!;
  const months = monthsBetween(first, last);
  /** Position of an entry on the axis, in percent. */
  const place = (start: string, end: string) => ({
    left: ((monthsBetween(first, start) - 1) / months) * 100,
    width: (monthsBetween(start, end) / months) * 100,
  });
  return { lanes, first, last, months, place };
}
