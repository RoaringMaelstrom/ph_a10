import { Suspense } from "react"
import { Quote } from "lucide-react"

import { UserAvatar } from "@/components/layout/user-avatar"
import { RatingStars } from "@/components/listings/rating-stars"
import { Reveal } from "@/components/motion/reveal"
import { Skeleton } from "@/components/ui/skeleton"
import { TESTIMONIALS_COUNT, getTestimonials } from "@/lib/data/reviews"
import type { Testimonial } from "@/lib/reviews"

import { HomeSection, SectionHeader } from "./section-header"

/** Equal-width cards that stay centred when there are only one or two. */
const LIST_CLASS = "flex flex-wrap justify-center gap-5"
const ITEM_CLASS = "w-full md:w-[calc((100%-2.5rem)/3)]"

/**
 * Reviews from real buyers. Shown only once there are some: with none, or
 * when the API is down, the section is left out rather than shown empty.
 */
export function Testimonials() {
  return (
    <Suspense fallback={<TestimonialsSkeleton />}>
      <TestimonialsSection />
    </Suspense>
  )
}

function Header({ animate }: { animate?: boolean }) {
  return (
    <SectionHeader
      animate={animate}
      id="testimonials-title"
      eyebrow="Testimonials"
      title="What our buyers say"
      description="Every review comes from a buyer whose order was delivered."
      align="center"
    />
  )
}

async function TestimonialsSection() {
  let testimonials: Testimonial[]
  try {
    testimonials = await getTestimonials()
  } catch (error) {
    console.error("[home] could not load testimonials:", error)
    return null
  }
  if (testimonials.length === 0) return null

  return (
    <HomeSection labelledBy="testimonials-title" tone="muted">
      <Header />
      <ul className={LIST_CLASS}>
        {testimonials.map((testimonial, index) => (
          <Reveal
            as="li"
            key={testimonial._id}
            index={index}
            className={ITEM_CLASS}
          >
            <TestimonialCard testimonial={testimonial} />
          </Reveal>
        ))}
      </ul>
    </HomeSection>
  )
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const { reviewer, listing } = testimonial
  return (
    <figure className="flex h-full flex-col gap-5 rounded-2xl border bg-card p-6 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <RatingStars value={testimonial.rating} />
        <Quote className="size-7 text-primary/25" aria-hidden="true" />
      </div>
      <blockquote className="line-clamp-6 flex-1 text-base text-pretty">
        <p>{testimonial.comment}</p>
      </blockquote>
      <figcaption className="flex items-center gap-3 border-t pt-4">
        <UserAvatar name={reviewer.name} image={reviewer.image} />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold">
            {reviewer.name}
          </span>
          {listing && (
            <span className="truncate text-xs text-muted-foreground">
              Bought {listing.title}
              {listing.category && ` · ${listing.category}`}
            </span>
          )}
        </div>
      </figcaption>
    </figure>
  )
}

function TestimonialsSkeleton() {
  return (
    <HomeSection labelledBy="testimonials-title" tone="muted">
      <Header animate={false} />
      <div
        role="status"
        aria-label="Loading testimonials"
        className={LIST_CLASS}
      >
        {Array.from({ length: TESTIMONIALS_COUNT }, (_, index) => (
          <div
            key={index}
            className={`${ITEM_CLASS} flex flex-col gap-5 rounded-2xl border bg-card p-6`}
          >
            <Skeleton className="h-4 w-24" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="flex items-center gap-3 border-t pt-4">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </HomeSection>
  )
}
