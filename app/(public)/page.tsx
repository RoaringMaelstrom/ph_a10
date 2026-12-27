import { MotionProvider } from "@/components/motion/reveal"
import { startSellingHref } from "@/lib/seller-application"
import { getSession } from "@/lib/session"

import { FeaturedListings } from "./_components/home/featured-listings"
import { Hero } from "./_components/home/hero"
import { HowItWorks } from "./_components/home/how-it-works"
import { PopularCategories } from "./_components/home/popular-categories"
import { SellCta } from "./_components/home/sell-cta"
import { Testimonials } from "./_components/home/testimonials"
import { WhyChooseUs } from "./_components/home/why-choose-us"

/**
 * Home page. The static sections render at once; featured listings,
 * categories and testimonials stream in behind their own skeletons.
 */
export default async function HomePage() {
  // "Start Selling" depends on who is signed in. A session error only
  // changes the link, so it shouldn't take the home page down.
  const session = await getSession().catch(() => null)
  const sellHref = startSellingHref(session?.user ?? null)

  return (
    <MotionProvider>
      <main>
        <Hero sellHref={sellHref} />
        <FeaturedListings />
        <HowItWorks />
        <PopularCategories />
        <WhyChooseUs />
        <Testimonials />
        <SellCta sellHref={sellHref} />
      </main>
    </MotionProvider>
  )
}
