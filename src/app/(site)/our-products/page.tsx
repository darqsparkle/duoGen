import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Stethoscope, Wrench } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { FinalCta } from "@/components/home/FinalCta";
import { ShotFrame } from "@/components/products/ShotFrame";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { products, type Product } from "@/lib/products";

export const metadata: Metadata = {
  title: "Our Products",
  description:
    "Products built and run by DuoGen Tech Solutions: MedQueue, live OPD tokens for clinics and hospitals, and Vahan OS, GST billing and jobcards for garages.",
  alternates: { canonical: "/our-products" },
};

const icons: Record<string, typeof Stethoscope> = { medqueue: Stethoscope, "vahan-os": Wrench };

/** "Who are you?" choice card: leads to that product's page. */
function PersonaCard({ product, index }: { product: Product; index: number }) {
  const Icon = icons[product.slug] ?? ArrowRight;
  return (
    <Reveal dir={index % 2 ? "right" : "left"} delay={index * 80} className="h-full">
      <Link
        href={`/our-products/${product.slug}`}
        className="group relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/12 bg-white/[0.04] transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:border-glow/50 hover:bg-white/[0.07] hover:shadow-[0_30px_80px_-30px_rgb(124_255_178/0.45)]"
      >
        <div className="flex flex-1 flex-col p-7 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-glow/10 text-glow ring-1 ring-glow/30 transition-colors duration-500 group-hover:bg-glow group-hover:text-navy">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-glow text-navy shadow-[0_10px_40px_-8px_rgb(124_255_178/0.6)] transition-transform duration-500 group-hover:translate-x-1">
              <ArrowRight aria-hidden className="size-5" />
            </span>
          </div>
          <h2 className="mt-6 font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-semibold tracking-[-0.03em]">
            {product.persona.title}
          </h2>
          <p className="mt-1.5 text-white/60">{product.persona.description}</p>
          <p className="mt-5 text-sm text-white/70">
            <span className="font-display text-lg font-semibold text-glow">{product.name}</span>
            <span className="mx-2 text-white/30">·</span>
            {product.tagline}
          </p>
        </div>
        <div className="relative h-36 overflow-hidden border-t border-white/10 sm:h-44">
          <Image
            src={product.hero.src}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover object-top opacity-80 transition-all duration-700 ease-out-expo group-hover:scale-[1.03] group-hover:opacity-100"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-navy via-navy/20 to-transparent" />
        </div>
      </Link>
    </Reveal>
  );
}

/** Compact overview of one product: what it is and how it works, in three steps. */
function ProductOverview({ product, index }: { product: Product; index: number }) {
  return (
    <article aria-labelledby={`${product.slug}-title`} className="flex flex-col gap-8">
      <Reveal dir="scale">
        <div className="relative isolate grid gap-10 overflow-hidden rounded-[2rem] bg-navy p-7 text-white sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:p-14">
          <div aria-hidden className="grid-lines-dark absolute inset-0 -z-10 opacity-70" />
          <div aria-hidden className="absolute -top-40 -right-40 -z-10 size-[36rem] rounded-full bg-[radial-gradient(circle,rgb(124_255_178/0.18),transparent_60%)]" />
          <div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] uppercase">
              <span className="text-white/50">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-white/50">{product.category}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-glow/30 bg-glow/10 px-2.5 py-1 text-glow">
                <span className="size-1.5 rounded-full bg-glow shadow-[0_0_8px_rgb(124_255_178)]" />
                {product.status}
              </span>
            </div>
            <h3 id={`${product.slug}-title`} className="mt-6 font-display text-[clamp(2.4rem,5vw,3.8rem)] leading-none font-semibold tracking-[-0.04em]">
              {product.name}
            </h3>
            <p className="mt-4 font-display text-xl text-glow-gradient sm:text-2xl">{product.tagline}</p>
            <p className="mt-6 max-w-xl leading-relaxed text-white/70">{product.summary}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href={`/our-products/${product.slug}`}
                className="group/more inline-flex min-h-12 items-center gap-2 rounded-full bg-glow px-6 font-semibold text-navy shadow-[0_10px_40px_-8px_rgb(124_255_178/0.6)] transition-transform hover:-translate-y-0.5"
              >
                See how {product.name} works
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover/more:translate-x-0.5" />
              </Link>
              <a
                href={product.url}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-5 font-medium text-white/85 transition-colors hover:border-glow/50 hover:text-white"
              >
                {new URL(product.url).host}
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </div>
          </div>
          <ShotFrame shot={product.hero} />
        </div>
      </Reveal>

      <ol className="grid gap-4 md:grid-cols-3">
        {product.steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={i * 80}>
            <div className="flex h-full flex-col gap-4 rounded-[1.75rem] border border-line bg-white p-7">
              <span className="font-mono text-[0.7rem] tracking-[0.22em] text-muted uppercase">Step {i + 1}</span>
              <h4 className="font-display text-xl font-semibold tracking-tight">{step.title}</h4>
              <p className="leading-relaxed text-muted">{step.description}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </article>
  );
}

export default function OurProductsPage() {
  return (
    <>
      <section data-nav="dark" aria-labelledby="page-title" className="relative isolate overflow-hidden bg-navy pt-32 pb-20 text-white md:pt-36 md:pb-28">
        <div aria-hidden className="grid-lines-dark absolute inset-0 -z-10" />
        <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 size-[50rem] -translate-x-1/2 translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(124_255_178/0.18),transparent_60%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs path="/our-products" tone="dark" />
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="animate-rise">
                <Eyebrow tone="dark">Our Products</Eyebrow>
              </div>
              <h1
                id="page-title"
                className="animate-rise mt-5 font-display text-[clamp(2.3rem,5vw,4rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance"
                style={{ animationDelay: "80ms" }}
              >
                Who are you? <span className="text-glow-gradient">We built it for you.</span>
              </h1>
            </div>
            <p className="animate-rise max-w-md text-base leading-relaxed text-white/65" style={{ animationDelay: "160ms" }}>
              Besides building software for our clients, we design, ship and run our own products. Pick your business to
              see the one made for it.
            </p>
          </div>

          <div className="mt-10">
            <div className="grid gap-5 md:grid-cols-2">
              {products.map((product, index) => (
                <PersonaCard key={product.slug} product={product} index={index} />
              ))}
            </div>
            <a
              href="#all-products"
              className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-6 font-medium text-white/85 transition-colors hover:border-glow/50 hover:text-white"
            >
              Not sure? Explore all products
              <ArrowDown aria-hidden className="size-4 transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>
      </section>

      <section id="all-products" data-nav="light" aria-label="All products" className="scene-sheet scroll-mt-20 bg-lilac pt-20 pb-28 md:pt-28 md:pb-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={`${products.length} products`}
            title="Built by DuoGen, used every day."
            description="Each product solves one everyday problem well, for the people who use it from morning to closing time."
            className="mb-12 md:mb-16"
          />
          <div className="flex flex-col gap-24">
            {products.map((product, index) => (
              <ProductOverview key={product.slug} product={product} index={index} />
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
