import { TransitionLink } from "@/components/TransitionLink";

export default function NotFound() {
  return (
    <section className="page-width pb-20 pt-40 md:pt-56">
      <h1 className="section-title">This page doesn’t exist</h1>
      <p className="mt-4 max-w-[46ch] text-muted">
        The address may have changed. Every project is on the home page.
      </p>
      <TransitionLink href="/#projects" className="button button-primary mt-8">
        See projects
      </TransitionLink>
    </section>
  );
}
