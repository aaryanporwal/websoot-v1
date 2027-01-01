import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomeImages } from "../src/types/homeImages";
import { PHOTOS_URL } from "../src/lib/siteIdentity";
import { useSiteSounds } from "../hooks/useSiteSounds";
import { sectionReveal } from "./animation/sectionReveal";
import ResponsivePicture from "./ResponsivePicture";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export default function Trips({ images }: { images: HomeImages["trips"] }) {
  const root = useRef<HTMLElement>(null);
  const earthRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const sounds = useSiteSounds();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        sectionReveal(".trips-reveal", { trigger: root.current });

        // Scrolling turns the Earth slowly and flies the plane over its edge.
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          })
          .fromTo(earthRef.current, { rotation: 10 }, { rotation: -10 }, 0)
          .fromTo(orbitRef.current, { rotation: -100 }, { rotation: 70 }, 0);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="trips"
      className="group relative w-full overflow-hidden bg-body px-6 pb-8 pt-24 sm:px-10 md:py-24 lg:px-16"
    >
      <div className="mx-auto grid max-w-container items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h2 className="trips-reveal font-display text-fluid-md font-semibold leading-[1.08] tracking-tightest text-white">
            My trips live on a small Earth.
          </h2>
          <p className="trips-reveal mt-5 max-w-md font-sans text-lg text-muted sm:text-xl">
            Fly the toy plane, land in a country, and open the photos I took
            there.
          </p>
          <div className="mt-8">
            {/* The ::after stretches the link over the whole section, Earth
                included. Animate inside the link only: a transform on the link
                or a parent would shrink that area. */}
            <a
              href={PHOTOS_URL}
              target="_blank"
              rel="noreferrer"
              onClick={sounds.tap}
              className="inline-block rounded-sm font-display text-lg font-semibold text-voltage outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-voltage"
            >
              <span className="trips-reveal inline-flex items-center gap-2">
                See the trip photos
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1.5 motion-reduce:group-hover:translate-x-0"
                >
                  {"->"}
                </span>
              </span>
            </a>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[40rem] transition-transform duration-500 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:group-hover:scale-100">
          <div ref={earthRef} className="absolute inset-0">
            <ResponsivePicture
              picture={images.earth}
              alt="A small 3D Earth with forests, deserts, and tiny landmarks"
              loading="lazy"
              sizes="(min-width: 1280px) 40rem, (min-width: 768px) 50vw, 100vw"
              imgClassName="h-full w-full"
              className="block h-full w-full"
            />
          </div>
          <div
            ref={orbitRef}
            aria-hidden="true"
            className="absolute inset-0 -rotate-[28deg]"
          >
            <div className="absolute left-1/2 top-[6%] w-[15%] -translate-x-1/2 -translate-y-1/2">
              <ResponsivePicture
                picture={images.plane}
                alt=""
                loading="lazy"
                sizes="(min-width: 768px) 96px, 15vw"
                imgClassName="h-auto w-full"
                className="block"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
