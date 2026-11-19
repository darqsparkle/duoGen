import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { projects, type Project } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Our Projects",
  description:
    "Products built and run by DuoGen Tech Solutions, including MedQueue: live OPD token status for clinics and hospitals.",
  alternates: { canonical: "/our-projects" },
};

/** A small illustration of the patient's MedQueue token card. */
function MedQueuePreview() {
  return (
    <div aria-hidden className="relative mx-auto flex h-full min-h-[22rem] w-full max-w-md items-center justify-center">
      <div className="absolute size-80 rounded-full border border-glow/25 shadow-[0_0_80px_-10px_rgb(124_255_178/0.35)]" />
      <div className="animate-float absolute top-6 left-0 w-56 rounded-3xl border border-white/10 bg-midnight/90 p-4 text-white shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)]">
        <div className="flex justify-between text-[0.7rem] text-white/60">
          <span>Dr. Sharma · Room 1</span>
          <span className="font-bold tracking-[0.15em] text-glow">LIVE</span>
        </div>
        <div className="mt-3 rounded-2xl border border-glow/20 bg-glow/10 p-3">
          <div className="text-[0.65rem] text-white/55">Now serving</div>
          <div className="font-display text-4xl font-semibold text-glow">12</div>
        </div>
        <div className="mt-3 rounded-xl bg-glow py-2.5 text-center text-sm font-extrabold tracking-[0.14em] text-navy shadow-[0_0_30px_-6px_rgb(124_255_178)]">
          NEXT
        </div>
      </div>
      <div className="animate-float-slow relative ml-auto w-52 translate-x-2 rounded-[2rem] border-[6px] border-[#0c1024] bg-white p-4 pt-6 text-ink shadow-[0_40px_90px_-20px_rgb(0_0_0/0.75)]">
        <div className="text-center text-[0.65rem] text-muted">City Hospital · Dr. Sharma</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-line bg-lilac py-2 text-center">
            <div className="text-[0.55rem] tracking-[0.14em] text-muted uppercase">Now</div>
            <div className="font-display text-3xl font-semibold">12</div>
          </div>
          <div className="rounded-xl border border-[#b9f0cf] bg-mint py-2 text-center">
            <div className="text-[0.55rem] tracking-[0.14em] text-muted uppercase">You</div>
            <div className="font-display text-3xl font-semibold text-[#0f9a57]">17</div>
          </div>
        </div>
        <div className="mt-3 text-center font-display text-xl font-semibold">~25 min</div>
        <div className="text-center text-[0.7rem] text-muted">5 people ahead of you</div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-lavender">
          <div className="h-full w-3/5 rounded-full bg-linear-to-r from-[#3ef0a0] to-cyan" />
        </div>
        <div className="mt-3 rounded-lg bg-ink py-2 text-center text-[0.7rem] font-semibold text-white">Leave home by 11:40</div>
      </div>
    </div>
  );
}

function ProjectShowcase({ project, index }: { project: Project; index: number }) {
  return (
    <article aria-labelledby={`${project.slug}-title`} className="flex flex-col gap-6">
      <Reveal dir="scale">
        <div className="relative isolate grid gap-10 overflow-hidden rounded-[2rem] bg-navy p-7 text-white sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:p-14">
          <div aria-hidden className="grid-lines-dark absolute inset-0 -z-10 opacity-70" />
          <div aria-hidden className="absolute -top-40 -right-40 -z-10 size-[36rem] rounded-full bg-[radial-gradient(circle,rgb(124_255_178/0.18),transparent_60%)]" />
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] uppercase">
              <span className="text-white/50">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-white/50">{project.category}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-glow/30 bg-glow/10 px-2.5 py-1 text-glow">
                <span className="size-1.5 rounded-full bg-glow shadow-[0_0_8px_rgb(124_255_178)]" />
                {project.status}
              </span>
            </div>
            <h2 id={`${project.slug}-title`} className="mt-6 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none font-semibold tracking-[-0.04em]">
              {project.name}
            </h2>
            <p className="mt-4 font-display text-xl text-glow-gradient sm:text-2xl">{project.tagline}</p>
            <p className="mt-6 max-w-xl leading-relaxed text-white/70">{project.summary}</p>
            <ul className="mt-7 flex flex-wrap gap-2">
              {project.audience.map((item) => (
                <li key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/80">
                  {item}
                </li>
              ))}
            </ul>
            {project.url && (
              <div className="mt-9 flex flex-wrap gap-3">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener"
                  className="group/visit inline-flex min-h-12 items-center gap-2 rounded-full bg-glow px-6 font-semibold text-navy shadow-[0_10px_40px_-8px_rgb(124_255_178/0.6)] transition-transform hover:-translate-y-0.5"
                >
                  Visit {project.name}
                  <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" />
                </a>
                <span className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-5 font-mono text-sm text-white/70">
                  {new URL(project.url).host}
                </span>
              </div>
            )}
          </div>
          {project.slug === "medqueue" && <MedQueuePreview />}
        </div>
      </Reveal>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {project.highlights.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 60} dir={i % 2 ? "right" : "left"}>
            <div className="group flex h-full flex-col gap-6 rounded-[1.75rem] border border-line bg-white p-7 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgb(17_19_38/0.35)]">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-mint text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-glow">
                <Check aria-hidden className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{item.description}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 rounded-[1.5rem] border border-line bg-lilac p-5">
        <span className="mr-2 font-mono text-[0.65rem] tracking-[0.22em] text-muted uppercase">Built with</span>
        {project.stack.map((item) => (
          <span key={item} className="rounded-full bg-white px-3 py-1.5 text-sm font-medium shadow-[0_1px_0_rgb(17_19_38/0.05)]">
            {item}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function OurProjectsPage() {
  return (
    <>
      <section data-nav="dark" aria-labelledby="page-title" className="relative isolate overflow-hidden bg-navy pt-36 pb-28 text-white md:pt-44 md:pb-36">
        <div aria-hidden className="grid-lines-dark absolute inset-0 -z-10" />
        <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 size-[50rem] -translate-x-1/2 translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(124_255_178/0.18),transparent_60%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs path="/our-projects" tone="dark" />
          <div className="animate-rise mt-7">
            <Eyebrow tone="dark">Our Projects</Eyebrow>
          </div>
          <h1
            id="page-title"
            className="animate-rise mt-6 max-w-4xl font-display text-[clamp(2.5rem,7.4vw,6rem)] leading-[0.94] font-semibold tracking-[-0.045em] text-balance"
            style={{ animationDelay: "80ms" }}
          >
            Products we build <span className="text-glow-gradient">and run.</span>
          </h1>
          <p className="animate-rise mt-7 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg" style={{ animationDelay: "160ms" }}>
            Besides building software for our clients, we design, ship and operate our own products. Each one solves a
            real, everyday problem for the people who use it.
          </p>
        </div>
      </section>

      <section data-nav="light" aria-label="Projects" className="scene-sheet bg-lilac pt-20 pb-28 md:pt-28 md:pb-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={`${projects.length} ${projects.length === 1 ? "product" : "products"}`}
            title="Built by DuoGen, used every day."
            className="mb-12 md:mb-16"
          />
          <div className="flex flex-col gap-20">
            {projects.map((project, index) => (
              <ProjectShowcase key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>

      <FinalCta
        eyebrow="Have an idea?"
        title={
          <>
            Let&apos;s build your <span className="text-glow-gradient">next product.</span>
          </>
        }
        cta="Start Your Project"
        compact
      />
    </>
  );
}
