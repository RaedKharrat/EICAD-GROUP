import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

type Row = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);

@Injectable()
export class StatsService {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  /** Counts a project page view. Unknown slugs are ignored. */
  async trackView(slug: string): Promise<boolean> {
    const rows: Row[] = await this.db.query(
      `INSERT INTO project_view_days (day, "projectId", count)
       SELECT CURRENT_DATE, p.id, 1 FROM projects p WHERE p.slug = $1
       ON CONFLICT (day, "projectId") DO UPDATE SET count = project_view_days.count + 1
       RETURNING id`,
      [slug],
    );
    return rows.length > 0;
  }

  async overview() {
    const [
      projectTotals,
      byService,
      byPhase,
      byYear,
      inquiryTotals,
      inquiriesByWeek,
      inquiriesByService,
      viewsByDay,
      viewTotals,
      topProjects,
      recentInquiries,
      recentProjects,
    ] = await Promise.all([
      this.db.query(`SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE NOT "comingSoon")::int AS published,
          COUNT(*) FILTER (WHERE "comingSoon")::int AS "comingSoon"
        FROM projects`),
      this.db.query(`SELECT service AS key, COUNT(*)::int AS count FROM projects GROUP BY service ORDER BY count DESC`),
      this.db.query(`SELECT "phaseDeProjet" AS key, COUNT(*)::int AS count FROM projects GROUP BY "phaseDeProjet"`),
      this.db.query(`SELECT COALESCE(NULLIF("dateDeConstruction", ''), 'Unknown') AS year, COUNT(*)::int AS count
        FROM projects GROUP BY 1 ORDER BY 1`),
      this.db.query(`SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'new')::int AS "new",
          COUNT(*) FILTER (WHERE "createdAt" >= NOW() - INTERVAL '30 days')::int AS last30,
          COUNT(*) FILTER (WHERE "createdAt" >= NOW() - INTERVAL '60 days' AND "createdAt" < NOW() - INTERVAL '30 days')::int AS prev30,
          COUNT(*) FILTER (WHERE status = 'replied')::int AS replied
        FROM inquiries`),
      this.db.query(`SELECT to_char(w, 'YYYY-MM-DD') AS week, COALESCE(c.count, 0)::int AS count
        FROM generate_series(date_trunc('week', NOW()) - INTERVAL '11 weeks', date_trunc('week', NOW()), INTERVAL '1 week') w
        LEFT JOIN (
          SELECT date_trunc('week', "createdAt") AS wk, COUNT(*) AS count FROM inquiries GROUP BY 1
        ) c ON c.wk = w
        ORDER BY w`),
      this.db.query(`SELECT COALESCE(service, 'Not specified') AS key, COUNT(*)::int AS count
        FROM inquiries GROUP BY 1 ORDER BY count DESC`),
      this.db.query(`SELECT to_char(d, 'YYYY-MM-DD') AS day, COALESCE(v.count, 0)::int AS count
        FROM generate_series(CURRENT_DATE - 29, CURRENT_DATE, INTERVAL '1 day') d
        LEFT JOIN (SELECT day, SUM(count) AS count FROM project_view_days GROUP BY day) v ON v.day = d::date
        ORDER BY d`),
      this.db.query(`SELECT
          COALESCE(SUM(count) FILTER (WHERE day > CURRENT_DATE - 30), 0)::int AS last30,
          COALESCE(SUM(count) FILTER (WHERE day <= CURRENT_DATE - 30 AND day > CURRENT_DATE - 60), 0)::int AS prev30,
          COALESCE(SUM(count), 0)::int AS total
        FROM project_view_days`),
      this.db.query(`SELECT p.id, p.slug, p.titre, p."coverImage", p.service, SUM(v.count)::int AS views
        FROM project_view_days v JOIN projects p ON p.id = v."projectId"
        WHERE v.day > CURRENT_DATE - 30
        GROUP BY p.id ORDER BY views DESC LIMIT 5`),
      this.db.query(`SELECT id, name, email, service, status, "projectSlug", "createdAt"
        FROM inquiries ORDER BY "createdAt" DESC LIMIT 5`),
      this.db.query(`SELECT id, slug, titre, "coverImage", "phaseDeProjet", "updatedAt"
        FROM projects ORDER BY "updatedAt" DESC LIMIT 5`),
    ]);

    const pt = projectTotals[0] ?? {};
    const it = inquiryTotals[0] ?? {};
    const vt = viewTotals[0] ?? {};

    return {
      generatedAt: new Date().toISOString(),
      projects: {
        total: num(pt.total),
        published: num(pt.published),
        comingSoon: num(pt.comingSoon),
        byService: byService.map((r: Row) => ({ key: String(r.key), count: num(r.count) })),
        byPhase: byPhase.map((r: Row) => ({ key: String(r.key), count: num(r.count) })),
        byYear: byYear.map((r: Row) => ({ key: String(r.year), count: num(r.count) })),
      },
      inquiries: {
        total: num(it.total),
        new: num(it.new),
        replied: num(it.replied),
        last30: num(it.last30),
        prev30: num(it.prev30),
        byWeek: inquiriesByWeek.map((r: Row) => ({ key: String(r.week), count: num(r.count) })),
        byService: inquiriesByService.map((r: Row) => ({ key: String(r.key), count: num(r.count) })),
        recent: recentInquiries,
      },
      views: {
        total: num(vt.total),
        last30: num(vt.last30),
        prev30: num(vt.prev30),
        byDay: viewsByDay.map((r: Row) => ({ key: String(r.day), count: num(r.count) })),
        topProjects: topProjects.map((r: Row) => ({ ...r, views: num(r.views) })),
      },
      recentProjects,
    };
  }
}
