const projects = [
  {
    number: "01",
    title: "BugSnap",
    summary:
      "A Chrome side-panel extension that turns screenshots, context, files, and checklists into structured project tasks.",
    detail: "Capture workflow · resilient drafts · API integration",
    stack: ["JavaScript", "Chrome MV3", "Vitest"],
    href: "https://github.com/patoteGo/oops-2-issues-exntension",
  },
  {
    number: "02",
    title: "Pi Extensions",
    summary:
      "Reusable tools for AI-assisted development: a live Git status HUD and an automated write-test-review-fix workflow.",
    detail: "Developer experience · automation · package architecture",
    stack: ["TypeScript", "AI workflows", "Tooling"],
    href: "https://github.com/patoteGo/pi-extensions",
  },
  {
    number: "03",
    title: "Speech to Text",
    summary:
      "An end-to-end transcription product with recording, playback, speaker-aware conversations, history, and cost tracking.",
    detail: "Voice interface · persistent data · operational UX",
    stack: ["Next.js", "OpenAI", "PostgreSQL"],
    href: "https://github.com/patoteGo/speech-to-text",
  },
];

const posts = [
  {
    date: "FIELD NOTE 01",
    title: "Designing AI features people can actually trust",
    summary:
      "A practical framework for validation, failure handling, and keeping a human in control.",
    readingTime: "6 min read",
  },
  {
    date: "FIELD NOTE 02",
    title: "From operational pain to a product worth shipping",
    summary:
      "How I move from a fuzzy workflow problem to a focused interface, data model, and delivery plan.",
    readingTime: "8 min read",
  },
  {
    date: "FIELD NOTE 03",
    title: "What good developer tooling gets out of the way",
    summary:
      "Notes on feedback loops, safe automation, and tools that make the right action feel obvious.",
    readingTime: "5 min read",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header shell">
        <a className="wordmark" href="#top" aria-label="Patricio Gonzalez, home">
          PG<span>.</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#work">Work</a>
          <a href="#writing">Writing</a>
          <a href="#about">About</a>
          <a className="nav-contact" href="#contact">Let&apos;s talk ↗</a>
        </nav>
      </header>

      <section className="hero shell" id="top">
        <div className="hero-kicker">
          <span>Patricio Gonzalez</span>
          <span>Software Engineer · Brazil</span>
        </div>
        <h1>
          I build useful <em>software</em>—and write about the choices behind it.
        </h1>
        <div className="hero-footer">
          <p>
            Full-stack product engineer working across developer tools, applied AI,
            and thoughtful web experiences.
          </p>
          <a href="#work" aria-label="Explore selected work">
            Explore selected work <span>↓</span>
          </a>
        </div>
      </section>

      <section className="section shell" id="work">
        <div className="section-heading">
          <p>Selected work</p>
          <p>Products shaped end to end—from the user problem to production.</p>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <a
              className="project-card"
              href={project.href}
              key={project.title}
              target="_blank"
              rel="noreferrer"
            >
              <div className="project-topline">
                <span>{project.number}</span>
                <span aria-hidden="true">↗</span>
              </div>
              <div>
                <p className="project-detail">{project.detail}</p>
                <h2>{project.title}</h2>
                <p className="project-summary">{project.summary}</p>
              </div>
              <ul aria-label={`${project.title} technology stack`}>
                {project.stack.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </a>
          ))}
        </div>
        <a
          className="text-link all-work"
          href="https://github.com/patoteGo?tab=repositories"
          target="_blank"
          rel="noreferrer"
        >
          Browse all 97 repositories <span>↗</span>
        </a>
      </section>

      <section className="section shell writing-layout" id="writing">
        <div className="writing-main">
          <div className="section-heading">
            <p>Writing</p>
            <p>Field notes on building products, systems, and better tools.</p>
          </div>
          <div className="post-list">
            {posts.map((post) => (
              <article className="post" key={post.title}>
                <p className="post-meta">{post.date}</p>
                <div>
                  <h3>{post.title}</h3>
                  <p>{post.summary}</p>
                </div>
                <span>{post.readingTime}</span>
              </article>
            ))}
          </div>
          <p className="writing-note">
            The journal is ready for new posts. Each entry is kept in one small,
            editable collection so publishing the next idea stays simple.
          </p>
        </div>

        <aside className="about-card" id="about">
          <p className="eyebrow">About</p>
          <blockquote>
            “My sweet spot is translating a real operational problem into a clean,
            reliable product.”
          </blockquote>
          <p>
            I&apos;m a Software Engineer at Howdy focused on full-stack product engineering
            and applied AI. I move comfortably from UX and frontend systems through
            APIs, data, deployment, and production support.
          </p>
          <div className="capabilities">
            <span>TypeScript</span>
            <span>React / Next.js</span>
            <span>Node.js</span>
            <span>PostgreSQL</span>
            <span>LLM applications</span>
            <span>Developer experience</span>
          </div>
        </aside>
      </section>

      <section className="contact shell" id="contact">
        <p className="eyebrow">Have a useful problem?</p>
        <div className="contact-grid">
          <h2>Let&apos;s build something that matters.</h2>
          <div className="contact-copy">
            <p>
              I&apos;m interested in senior full-stack, frontend platform, developer
              tooling, and applied AI work.
            </p>
            <a
              className="contact-button"
              href="https://www.linkedin.com/in/patricio-gonzalez-fullstack-developer/"
              target="_blank"
              rel="noreferrer"
            >
              Start a conversation <span>↗</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="footer shell">
        <p>© {new Date().getFullYear()} Patricio Gonzalez</p>
        <div>
          <a href="https://github.com/patoteGo" target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href="https://www.linkedin.com/in/patricio-gonzalez-fullstack-developer/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
        </div>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
