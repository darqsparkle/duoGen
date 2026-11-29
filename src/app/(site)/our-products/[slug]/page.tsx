import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { FinalCta } from "@/components/home/FinalCta";
import { ShotFrame } from "@/components/products/ShotFrame";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/cn";
import { productBySlug, products } from "@/lib/products";
import { faqSchema } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/our-products/[slug]">): Promise<Metadata> {
  const product = productBySlug((await params).slug);
  if (!product) return {};
  return {
    title: `${product.name}: ${product.seoTitle ?? product.tagline}`,
    description: product.summary,
    alternates: { canonical: `/our-products/${product.slug}` },
    openGraph: { images: [{ url: product.hero.src }] },
  };
}

export default async function ProductPage({ params }: PageProps<"/our-products/[slug]">) {
  const product = productBySlug((await params).slug);
  if (!product) notFound();
  const host = new URL(product.url).host;
  const phone = product.mobile;

  return (
    <>
      <JsonLd data={faqSchema(product.faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: product.name,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          url: product.url,
          description: product.summary,
          publisher: { "@type": "Organization", name: "DuoGen Tech Solutions", url: "https://www.duogen.in" },
          ...(product.pricing && {
            offers: product.pricing.map((plan) => ({ "@type": "Offer", name: plan.name, price: plan.price.replace(/[^\d.]/g, "") || "0", priceCurrency: "INR" })),
          }),
        }}
      />

      {/* Hero */}
      <section data-nav="dark" aria-labelledby="page-title" className="relative isolate overflow-hidden bg-navy pt-36 pb-24 text-white md:pt-44 md:pb-32">
        <div aria-hidden className="grid-lines-dark absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -top-40 -right-40 -z-10 size-[44rem] rounded-full bg-[radial-gradient(circle,rgb(124_255_178/0.2),transparent_60%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs path="/our-products" child={{ href: `/our-products/${product.slug}`, label: product.name }} tone="dark" />
          <div className="mt-10 grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <div className="animate-rise flex flex-wrap items-center gap-3">
                <Eyebrow tone="dark">{product.category}</Eyebrow>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-glow/30 bg-glow/10 px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.2em] text-glow uppercase">
                  <span className="size-1.5 rounded-full bg-glow shadow-[0_0_8px_rgb(124_255_178)]" />
                  {product.status}
                </span>
              </div>
              <h1
                id="page-title"
                className="animate-rise mt-6 font-display text-[clamp(3rem,8vw,6rem)] leading-[0.92] font-semibold tracking-[-0.05em]"
                style={{ animationDelay: "80ms" }}
              >
                {product.name}
              </h1>
              <p className="animate-rise mt-5 font-display text-2xl text-glow-gradient sm:text-3xl" style={{ animationDelay: "140ms" }}>
                {product.tagline}
              </p>
              <p className="animate-rise mt-6 max-w-xl leading-relaxed text-white/70 sm:text-lg" style={{ animationDelay: "200ms" }}>
                {product.summary}
              </p>
              <div className="animate-rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: "260ms" }}>
                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener"
                  className="group/visit inline-flex min-h-12 items-center gap-2 rounded-full bg-glow px-6 font-semibold text-navy shadow-[0_10px_40px_-8px_rgb(124_255_178/0.6)] transition-transform hover:-translate-y-0.5"
                >
                  {product.cta}
                  <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" />
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-6 font-medium text-white/85 transition-colors hover:border-glow/50 hover:text-white"
                >
                  How it works
                  <ArrowDown aria-hidden className="size-4" />
                </a>
              </div>
              <p className="mt-4 font-mono text-xs text-white/45">{host}</p>
            </div>
            <div className="animate-rise relative" style={{ animationDelay: "200ms" }}>
              <ShotFrame shot={product.hero} priority />
              {phone && product.hero.frame !== "phone" && (
                <div className="animate-float absolute -bottom-12 -left-6 hidden w-40 sm:block lg:-left-12">
                  <ShotFrame shot={phone} />
                </div>
              )}
            </div>
          </div>

          <dl className="mt-20 grid gap-px overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/10 sm:grid-cols-3">
            {product.stats.map((stat) => (
              <div key={stat.label} className="bg-navy/80 px-7 py-6">
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-3xl font-semibold tracking-tight text-glow">{stat.value}</span>
                  <span className="mt-1 block text-sm text-white/60">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" data-nav="light" aria-labelledby="how-title" className="scene-sheet scroll-mt-20 bg-lilac py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="How it works" title={<span id="how-title">Three steps. That&apos;s the whole day.</span>} className="mb-16 md:mb-20" />
          <ol className="flex flex-col gap-20 md:gap-28">
            {product.steps.map((step, i) => (
              <li key={step.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <Reveal dir={i % 2 ? "right" : "left"} className={cn(i % 2 === 1 && "lg:order-2")}>
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-ink font-display text-lg font-semibold text-glow">{i + 1}</span>
                  <h3 className="mt-6 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight font-semibold tracking-[-0.03em]">{step.title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">{step.description}</p>
                </Reveal>
                <Reveal dir="scale" delay={100} className={cn("rounded-[2rem] bg-navy p-5 sm:p-8", step.shot.frame === "phone" && "py-10")}>
                  <ShotFrame shot={step.shot} />
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section data-nav="light" aria-labelledby="features-title" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Features" title={<span id="features-title">Everything the counter needs.</span>} className="mb-12 md:mb-16" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.highlights.map((item, i) => (
              <Reveal as="li" key={item.title} delay={i * 60} dir={i % 2 ? "right" : "left"}>
                <div className="group flex h-full flex-col gap-6 rounded-[1.75rem] border border-line bg-lilac/60 p-7 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:bg-white hover:shadow-[0_30px_60px_-34px_rgb(17_19_38/0.35)]">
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
        </div>
      </section>

      {/* More screens */}
      {product.gallery && (
        <section data-nav="dark" aria-labelledby="screens-title" className="relative isolate overflow-hidden bg-navy py-24 text-white md:py-32">
          <div aria-hidden className="grid-lines-dark absolute inset-0 -z-10 opacity-70" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading tone="dark" eyebrow="More screens" title={<span id="screens-title">Take a closer look.</span>} className="mb-12 md:mb-16" />
            <ul className="grid gap-10 md:grid-cols-2">
              {product.gallery.map((item, i) => (
                <Reveal as="li" key={item.caption} delay={i * 80} dir="up">
                  <ShotFrame shot={item.shot} />
                  <p className="mt-4 text-white/70">{item.caption}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Who it's for + pricing */}
      <section data-nav="light" aria-labelledby="pricing-title" className="bg-lilac py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 font-mono text-[0.65rem] tracking-[0.22em] text-muted uppercase">Made for</span>
            {product.audience.map((item) => (
              <span key={item} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium">{item}</span>
            ))}
          </div>
          <SectionHeading eyebrow="Pricing" title={<span id="pricing-title">Simple, monthly.</span>} description={product.pricingNote} className="mt-16 mb-12" />
          {product.pricing ? (
            <div className="grid max-w-4xl gap-5 md:grid-cols-2">
              {product.pricing.map((plan, i) => (
                <Reveal key={plan.name} delay={i * 80} dir="up">
                  <div
                    className={cn(
                      "relative flex h-full flex-col rounded-[2rem] border p-8",
                      plan.featured ? "border-transparent bg-navy text-white shadow-[0_40px_80px_-40px_rgb(7_9_27/0.8)]" : "border-line bg-white",
                    )}
                  >
                    {plan.featured && (
                      <span className="absolute top-6 right-6 rounded-full bg-glow px-3 py-1 text-xs font-bold text-navy">{plan.badge ?? "Most popular"}</span>
                    )}
                    <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
                    <p className={cn("mt-1 text-sm", plan.featured ? "text-white/60" : "text-muted")}>{plan.note}</p>
                    <p className="mt-6">
                      <span className="font-display text-5xl font-semibold tracking-tight">{plan.price}</span>
                      <span className={cn("ml-2", plan.featured ? "text-white/60" : "text-muted")}>{plan.period}</span>
                    </p>
                    <ul className="mt-7 space-y-3">
                      {plan.features.map((f) => (
                        <li key={f} className="flex gap-3">
                          <Check aria-hidden className={cn("mt-0.5 size-5 shrink-0", plan.featured ? "text-glow" : "text-[#0a8f52]")} />
                          <span className={plan.featured ? "text-white/85" : ""}>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={plan.href ?? `${product.url}/signup`}
                      target="_blank"
                      rel="noopener"
                      className={cn(
                        "mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold transition-transform hover:-translate-y-0.5",
                        plan.featured ? "bg-glow text-navy" : "bg-ink text-white",
                      )}
                    >
                      {plan.cta ?? "Start 14-day free trial"}
                      <ArrowUpRight aria-hidden className="size-4" />
                    </a>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <a
              href="/contact"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              Book a demo
              <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </section>

      {/* FAQ + stack */}
      <section data-nav="light" aria-labelledby="faq-title" className="bg-white py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
          <div>
            <SectionHeading eyebrow="Questions" title={<span id="faq-title">Good to know.</span>} />
            <div className="mt-10 flex flex-wrap items-center gap-2">
              <span className="mr-2 font-mono text-[0.65rem] tracking-[0.22em] text-muted uppercase">Built with</span>
              {product.stack.map((item) => (
                <span key={item} className="rounded-full bg-lilac px-3 py-1.5 text-sm font-medium">{item}</span>
              ))}
            </div>
          </div>
          <div className="divide-y divide-line rounded-[1.75rem] border border-line">
            {product.faqs.map((faq) => (
              <details key={faq.question} className="group px-7 py-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-semibold">
                  {faq.question}
                  <span aria-hidden className="text-2xl font-normal text-muted transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FinalCta
        eyebrow={product.name}
        title={
          <>
            Ready when <span className="text-glow-gradient">you are.</span>
          </>
        }
        description={product.closing ?? (product.pricing ? "Start your 14-day free trial today. No card needed." : "See MedQueue live, or talk to us about your hospital.")}
        cta={product.cta}
        href={product.url}
        compact
      />
    </>
  );
}
