import Link from "next/link";
import { SiteFooter } from "@/components/ClientSections";
import { chatPublic } from "@/lib/imf-chat/flags";
import { getAllLetters } from "@/data/letters";

export default function NotFound() {
  const chatOn = chatPublic(process.env);
  const letterCount = getAllLetters().length;
  return (
    /* 404 is a page Google sends people to from stale results, so it gets the
       real footer too — otherwise the one route with no way onward is the one a
       lost visitor lands on. It used to inherit the thin layout footer. */
    <>
    <div className="min-h-screen flex items-center justify-center bg-paper">
      <div className="text-center px-6 max-w-md">
        <p className="font-mono text-amber text-sm tracking-[0.3em] mb-4">404</p>
        <h1 className="font-serif text-5xl md:text-7xl font-semibold text-ink tracking-[-0.02em]">
          This page took a walk<span className="text-amber">.</span>
        </h1>
        <p className="script text-2xl md:text-3xl mt-4 -rotate-1">but we&rsquo;re still here.</p>
        <p className="text-muted-warm text-lg mt-6 mb-9 leading-relaxed">
          The page you&rsquo;re looking for doesn&rsquo;t exist — but we do. Come home.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-forest">
            Back to home
          </Link>
          {chatOn && (
            <Link href="/letter-chat" className="btn-clay">
              Start letter chat
            </Link>
          )}
          <Link href="/letters" className="btn-ghost">
            {`Browse ${letterCount} letters`}
          </Link>
        </div>
      </div>
    </div>
    <SiteFooter chatPublic={chatPublic(process.env)} />
    </>
  );
}
