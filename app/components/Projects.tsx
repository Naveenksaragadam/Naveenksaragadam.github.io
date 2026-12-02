'use client'

import { motion } from 'framer-motion'
import { ArrowUpRight, Database, Activity, Workflow } from 'lucide-react'

const projects = [
    {
        number: '01',
        title: 'Formula 1 Racing Analytics Platform',
        category: 'Lakehouse architecture',
        description: 'A data platform processing 70+ years of Formula 1 race data (10M+ records), built for fast analytical exploration across ingestion, transformation and serving layers.',
        techStack: ['Python', 'Airflow', 'ClickHouse', 'dbt', 'MinIO', 'Docker', 'Superset'],
        highlights: ['Bronze → Silver → Gold lakehouse layers with dbt', 'Orchestrated ingestion and transformations with Airflow', 'Interactive Superset dashboards powered by ClickHouse'],
        link: 'https://github.com/Naveenksaragadam/f1_pipeline',
        kind: 'f1'
    },
    {
        number: '02',
        title: 'SQL Data Warehouse',
        category: 'Data modeling',
        description: 'A PostgreSQL warehouse built around dimensional modeling and a star schema, designed to make analytical queries and business reporting easier to reason about.',
        techStack: ['PostgreSQL', 'SQL', 'Star Schema', 'ETL'],
        highlights: ['Designed fact and dimension tables for analytics', 'Built repeatable ETL workflows for curated data', 'Structured for clear, performant BI reporting'],
        link: 'https://github.com/Naveenksaragadam/sql-data-warehouse-project',
        kind: 'warehouse'
    },
    {
        number: '03',
        title: 'HR Analytics Dashboard',
        category: 'Decision intelligence',
        description: 'An interactive Tableau dashboard for exploring workforce trends and the key performance indicators that inform HR decisions.',
        techStack: ['Tableau', 'SQL', 'Data Visualization'],
        highlights: ['Clear KPI views for workforce and performance trends', 'Interactive Tableau exploration for faster analysis', 'Built for actionable HR reporting'],
        link: 'https://public.tableau.com/views/HRDashboard2_17455649649000/HRSummary?:language=en-US&:sid=&:redirect=auth&:display_count=n&:origin=viz_share_link',
        kind: 'analytics'
    }
]

function ProjectArtwork({ kind }: { kind: string }) {
    if (kind === 'f1') {
        return (
            <div className="project-artwork flex min-h-[300px] flex-col justify-between p-5 sm:p-7">
                <div className="flex items-center justify-between">
                    <span className="editorial-kicker">Pipeline / telemetry</span>
                    <Workflow size={18} className="project-accent" />
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                        { label: 'INGEST', value: '01', detail: 'Sources' },
                        { label: 'TRANSFORM', value: '02', detail: 'dbt models' },
                        { label: 'SERVE', value: '03', detail: 'Analytics' }
                    ].map((node, index) => (
                        <div key={node.value} className="project-node relative flex min-h-28 flex-col justify-between p-3 sm:p-4">
                            <span className="editorial-kicker !text-[0.55rem]">{node.value}</span>
                            <div>
                                <div className="text-xs font-semibold tracking-[0.12em]">{node.label}</div>
                                <div className="mt-1 text-[0.65rem] project-muted">{node.detail}</div>
                            </div>
                            {index < 2 && <span aria-hidden="true" className="absolute -right-2 top-1/2 z-10 h-px w-2 bg-[var(--accent)]" />}
                        </div>
                    ))}
                </div>
                <div className="flex items-end justify-between border-t border-[var(--line)] pt-4">
                    <div><div className="editorial-display text-4xl text-[var(--foreground)]">70+</div><div className="editorial-kicker">Years of race data</div></div>
                    <div className="text-right"><div className="editorial-display text-4xl text-[var(--accent)]">10M+</div><div className="editorial-kicker">Records</div></div>
                </div>
            </div>
        )
    }

    if (kind === 'warehouse') {
        return (
            <div className="project-artwork flex min-h-[300px] flex-col justify-between p-5 sm:p-7">
                <div className="flex items-center justify-between"><span className="editorial-kicker">Dimensional model / schema</span><Database size={18} className="project-accent" /></div>
                <div className="relative mx-auto grid w-full max-w-[360px] grid-cols-3 gap-3">
                    <div className="project-node col-start-2 flex min-h-12 items-center justify-center text-xs tracking-widest">DIM_DATE</div>
                    <div className="project-node col-start-1 row-start-2 flex min-h-12 items-center justify-center text-xs tracking-widest">DIM_CUSTOMER</div>
                    <div className="project-node col-start-2 row-start-2 flex min-h-20 flex-col items-center justify-center border-[var(--accent)]/60 text-center"><span className="editorial-kicker !text-[0.55rem]">Central fact</span><span className="mt-1 text-sm font-semibold text-[var(--accent)]">FACT_SALES</span></div>
                    <div className="project-node col-start-3 row-start-2 flex min-h-12 items-center justify-center text-xs tracking-widest">DIM_PRODUCT</div>
                    <div className="project-node col-start-2 row-start-3 flex min-h-12 items-center justify-center text-xs tracking-widest">DIM_STORE</div>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--line)] pt-4"><span className="editorial-kicker">PostgreSQL / Star schema</span><span className="editorial-kicker project-accent">Fact + dimensions</span></div>
            </div>
        )
    }

    return (
        <div className="project-artwork flex min-h-[300px] flex-col justify-between p-5 sm:p-7">
            <div className="flex items-center justify-between"><span className="editorial-kicker">Workforce / analytics</span><Activity size={18} className="project-accent" /></div>
            <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                    {['HEADCOUNT', 'RETENTION', 'PERFORMANCE'].map((label, index) => (
                        <div key={label} className="project-node p-3"><div className="editorial-kicker !text-[0.48rem]">{label}</div><div className="mt-2 editorial-display text-2xl">{['01', '02', '03'][index]}</div></div>
                    ))}
                </div>
                <div className="flex h-28 items-end gap-2 border-b border-l border-[var(--line-strong)] px-3 pb-2">
                    {[32, 55, 43, 76, 62, 88, 70, 96, 78, 100, 84, 92].map((height, index) => (
                        <div key={index} className="flex-1 bg-[var(--accent)]/70 transition-opacity duration-300 hover:opacity-100" style={{ height: height + '%' }} />
                    ))}
                </div>
            </div>
            <div className="flex items-center justify-between border-t border-[var(--line)] pt-4"><span className="editorial-kicker">Tableau / interactive reporting</span><span className="editorial-kicker project-accent">Explore trends</span></div>
        </div>
    )
}

export default function Projects() {
    return (
        <section id="work" className="relative z-10 w-full overflow-hidden px-6 py-28 md:px-12 md:py-40">
            <div aria-hidden="true" className="editorial-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-2/3 opacity-35" />
            <div className="mx-auto max-w-[1440px]">
                <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="mb-16 flex flex-col justify-between gap-8 border-b border-[var(--line)] pb-8 md:mb-24 md:flex-row md:items-end">
                    <div>
                        <div className="mb-4 flex items-center gap-3"><span className="h-px w-10 bg-[var(--accent)]" /><span className="editorial-kicker">Selected work / 2024—26</span></div>
                        <h2 className="editorial-display text-[clamp(3.5rem,7vw,7rem)] leading-[0.95]">Built to <span className="italic text-[var(--accent)]">matter.</span></h2>
                    </div>
                    <p className="max-w-sm text-base leading-relaxed text-[var(--muted)] md:pb-2">A selection of data platforms, analytical models and decision tools. Each project starts with a problem and ends with something people can use.</p>
                </motion.div>

                <div className="space-y-16 md:space-y-24">
                    {projects.map((project, index) => (
                        <motion.a
                            key={project.number}
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            initial={{ opacity: 0, y: 28 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.12 }}
                            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                            className="group grid grid-cols-1 gap-8 border-b border-[var(--line)] pb-16 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:gap-12 md:pb-24 lg:grid-cols-2 lg:items-center"
                            aria-label={'Open ' + project.title + ' project'}
                        >
                            <div className={index % 2 === 1 ? 'lg:order-2' : ''}><ProjectArtwork kind={project.kind} /></div>
                            <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                                <div className="mb-7 flex items-center justify-between"><span className="editorial-kicker project-accent">{project.number} / {project.category}</span><ArrowUpRight size={20} className="text-[var(--muted)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[var(--accent)]" /></div>
                                <h3 className="editorial-display max-w-xl text-4xl leading-[1.05] tracking-tight text-[var(--foreground)] md:text-5xl">{project.title}</h3>
                                <p className="mt-6 max-w-xl text-base leading-[1.8] text-[var(--muted)]">{project.description}</p>
                                <ul className="mt-7 space-y-3">
                                    {project.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--foreground)]/80"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{highlight}</li>)}
                                </ul>
                                <div className="mt-8 flex flex-wrap gap-2">{project.techStack.map((tech) => <span key={tech} className="border border-[var(--line)] px-3 py-1.5 text-[0.65rem] tracking-wide text-[var(--muted)]">{tech}</span>)}</div>
                                <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]">Open project <ArrowUpRight size={15} /></div>
                            </div>
                        </motion.a>
                    ))}
                </div>
            </div>
        </section>
    )
}