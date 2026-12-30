import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { pageHead } from "@/lib/standings-search";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy Policy", "/privacy"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="font-mono text-xs text-muted">Effective December 28, 2026</p>
      </header>

      <Section title="Accounts and ballots">
        <p>
          You can read the standings without an account. To vote, you sign in through WorkOS, which
          handles your name, email address, and sign-in details and sets a cookie that keeps you
          signed in. We store your ballots under your WorkOS user ID. Public standings show combined
          results, not who cast each ballot.
        </p>
        <p>
          While you edit a ballot, your browser keeps an unsaved draft in its local storage on your
          device.
        </p>
      </Section>

      <Section title="Hosting">
        <p>
          The site and its database run on Cloudflare, which processes standard request data such as
          IP address and page address to serve and protect the site.
        </p>
      </Section>

      <Section title="Advertising (Google AdSense)">
        <p>
          The standings pages may show ads served by Google AdSense. Third-party vendors, including
          Google, use cookies or similar technologies to serve ads based on your visits to this and
          other websites. Ballot pages do not load ads.
        </p>
        <p>
          You can turn off personalized ads in{" "}
          <ExternalLink href="https://adssettings.google.com/">Google Ads Settings</ExternalLink>,
          opt out of other vendors at{" "}
          <ExternalLink href="https://www.aboutads.info/choices/">aboutads.info</ExternalLink>, or
          read{" "}
          <ExternalLink href="https://policies.google.com/technologies/partner-sites">
            how Google uses data from sites that use its services
          </ExternalLink>
          .
        </p>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 text-base leading-relaxed text-ink-soft">
      <h2 className="font-serif text-2xl font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-navy underline underline-offset-2"
    >
      {children}
    </a>
  );
}
