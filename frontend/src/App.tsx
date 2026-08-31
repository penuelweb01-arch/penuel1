import { Component, Suspense, lazy, useEffect, type ReactNode } from "react";
import { ROUTES, isPrivatePath, usePath } from "./lib/router";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { LogoMark } from "./components/Icons";
import Home from "./pages/Home";
import WhoWeAre from "./pages/WhoWeAre";
import OurWork from "./pages/OurWork";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

/* Administrative screens are code-split: a normal visitor never downloads
   or parses them, which keeps the public bundle small. */
const Login = lazy(() => import("./pages/Login"));
const Admin = lazy(() => import("./pages/Admin"));
const Database = lazy(() => import("./pages/Database"));

/* Error boundary. Renders a calm apology and reveals no internals. */
class SanctuaryBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* deliberately silent — nothing is logged to the console in production */
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-ebony px-6 text-center text-parchment">
          <LogoMark className="h-14 w-14 text-parchment/70" />
          <p className="mt-8 text-[0.7rem] font-bold uppercase tracking-[0.34em] text-gold-2">
            Something broke
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
            That's our fault, <span className="italic text-gold-2">not yours.</span>
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-sand">
            A refresh usually sorts it. If it keeps happening, phone the office
            and we'll get it looked at.
          </p>
          <button type="button" className="btn btn-gold mt-9" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const SITE = "Penuel Pentecostal Church";

const TITLES: Record<string, string> = {
  [ROUTES.home]: `${SITE} — We Meet God at Penuel`,
  [ROUTES.who]: `Who We Are — ${SITE}`,
  [ROUTES.work]: `Our Work — ${SITE}`,
  [ROUTES.about]: `About — ${SITE}`,
  [ROUTES.contact]: `Contact — ${SITE}`,
  [ROUTES.login]: `Staff Sign In — ${SITE}`,
  [ROUTES.admin]: `Management — ${SITE}`,
  [ROUTES.database]: `Records — ${SITE}`,
};

const DESCRIPTIONS: Record<string, string> = {
  [ROUTES.home]:
    "A Pentecostal church on Grace Avenue. Sunday service at 10am, midweek prayer Wednesdays, youth night Fridays. Everyone welcome, come as you are.",
  [ROUTES.who]:
    "Who we are at Penuel Pentecostal Church: our vision, the story behind our name, how the church grew, and exactly what we believe.",
  [ROUTES.work]:
    "The groups inside our church and the outreach work we do beyond our walls — food, clinics, school fees, and clean water.",
  [ROUTES.about]:
    "Our vision, what we do each week, our objectives, core values, and full statement of faith — written plainly.",
  [ROUTES.contact]:
    "Contact Penuel Pentecostal Church. Send a message or a prayer request, find our service times, and plan your first visit.",
};

function Page({ path }: { path: string }) {
  switch (path) {
    case ROUTES.home:
      return <Home />;
    case ROUTES.who:
      return <WhoWeAre />;
    case ROUTES.work:
      return <OurWork />;
    case ROUTES.about:
      return <About />;
    case ROUTES.contact:
      return <Contact />;
    case ROUTES.login:
      return <Login />;
    case ROUTES.admin:
      return <Admin />;
    case ROUTES.database:
      return <Database />;
    default:
      return <NotFound />;
  }
}

/** Keep <title>, description, canonical and robots in sync with the route. */
function useDocumentHead(path: string) {
  useEffect(() => {
    document.title = TITLES[path] ?? SITE;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
      if (!el) {
        el = document.createElement(selector.startsWith("link") ? "link" : "meta");
        if (selector.includes('name="description"')) el.setAttribute("name", "description");
        if (selector.includes('name="robots"')) el.setAttribute("name", "robots");
        if (selector.includes('property="og:title"')) el.setAttribute("property", "og:title");
        if (selector.includes('property="og:url"')) el.setAttribute("property", "og:url");
        if (selector.includes('rel="canonical"')) el.setAttribute("rel", "canonical");
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    const isPrivate = isPrivatePath(path);
    const canonical = `https://penuelpentecostalchurch.org/${path === "/" ? "" : `#${path}`}`;

    setMeta('meta[name="description"]', "content", DESCRIPTIONS[path] ?? DESCRIPTIONS[ROUTES.home]);
    setMeta('meta[property="og:title"]', "content", TITLES[path] ?? SITE);
    setMeta('meta[property="og:url"]', "content", canonical);
    setMeta('link[rel="canonical"]', "href", canonical);
    // Never let the administrative area into a search index.
    setMeta(
      'meta[name="robots"]',
      "content",
      isPrivate ? "noindex, nofollow, noarchive" : "index, follow, max-image-preview:large"
    );
  }, [path]);
}

function Shell() {
  const path = usePath();
  const isPrivate = isPrivatePath(path);

  useDocumentHead(path);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const target = sessionStorage.getItem("penuel-scroll-target");
    if (target) {
      sessionStorage.removeItem("penuel-scroll-target");
      window.setTimeout(
        () => document.getElementById(target)?.scrollIntoView({ behavior: "smooth" }),
        80
      );
    }
  }, [path]);

  return (
    <div className="min-h-svh bg-parchment">
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-gold px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-ebony transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* The public chrome is hidden inside the staff area. */}
      {!isPrivate && <Header path={path} />}

      <main id="main">
        <Suspense
          fallback={
            <div className="flex min-h-[60svh] items-center justify-center">
              <p className="text-sm tracking-wide text-stone">Loading…</p>
            </div>
          }
        >
          <Page path={path} />
        </Suspense>
      </main>

      {!isPrivate && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <SanctuaryBoundary>
      <Shell />
    </SanctuaryBoundary>
  );
}
