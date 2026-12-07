import React from "react";
import Head from "next/head";

import Button from "../components/button";
import Card from "../components/card";
import Dialog from "../components/dialog";
import Divider from "../components/divider";
import ExternalLink from "../components/external-link";
import Footer from "../components/footer";
import Form from "../components/form";
import Highlight from "../components/highlight";
import InlineLoader from "../components/inline-loader";
import InternalLink from "../components/internal-link";
import Message from "../components/message";
import SearchBar from "../components/search-bar";
import TextLink from "../components/text-link";

import ComputedValue from "../components/guidebook/computed-value";
import Specimen, { type ThemeName } from "../components/guidebook/specimen";
import TokenTable, { type Token } from "../components/guidebook/token-table";
import { LOADING_MESSAGES } from "../libs/constants";

import styles from "../components/guidebook/guidebook.module.css";

const COLOR_TOKENS: Token[] = [
  { name: "--color-bg", usage: "Page background" },
  { name: "--color-text", usage: "Body text, button and card text" },
  { name: "--color-surface", usage: "Buttons, cards, messages, dialogs" },
  { name: "--color-surface-hover", usage: "Hover and focus fill" },
  {
    name: "--color-brand",
    usage: "Podcast cards, logo tile, link badge, highlight, 404 panel",
  },
  {
    name: "--color-brand-border",
    usage: "Border on brand surfaces; ink in dark mode",
  },
  { name: "--color-on-brand", usage: "Text on brand and danger surfaces" },
  {
    name: "--color-accent",
    usage: "Text links, dividers, inline loader, form errors",
  },
  { name: "--color-link-hover", usage: "Text link hover" },
  {
    name: "--color-danger",
    usage: "Error message surface; the only red in dark mode",
  },
  { name: "--color-error-text", usage: "Form validation errors" },
  { name: "--color-overlay", usage: "Dialog scrim" },
  { name: "--color-divider", usage: "Footer rule, hairlines" },
  { name: "--color-input-bg", usage: "Text fields" },
  { name: "--color-input-text", usage: "Text field text" },
  { name: "--color-code-bg", usage: "Inline code" },
  { name: "--color-ink", usage: "Borders and shadows" },
  { name: "--color-focus", usage: "Keyboard focus ring (--focus-ring)" },
];

const VALUE_TOKENS: Token[] = [
  { name: "--image-filter", usage: "Photos go grayscale in dark mode" },
  {
    name: "--badge-size",
    usage: "Card link badge grows to fit its ink border in dark mode",
  },
  { name: "--display-light", usage: "Used by the .light-only utility" },
  { name: "--display-dark", usage: "Used by the .dark-only utility" },
];

const PRIMITIVES = [
  "--culturally-irrelevant-red",
  "--culturally-irrelevant-red-dark",
  "--highlight",
  "--highlight-dark",
  "--white",
  "--white-dark",
  "--dark",
  "--black",
  "--divider",
  "--divider-dark",
  "--overlay",
  "--overlay-dark",
  "--error-red-dark",
];

const SPACING = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"];

const MOTION = [
  ["Lift", "Buttons, links, cards: shadow 8px → 16px, up 2px", "--duration --ease"],
  ["Headline tilt", "Card title rotates −2°, scales 1.1 on hover", "--duration --ease"],
  ["Badge swing", "Card link badge rotates in from −25° and fades in", "--duration --ease"],
  ["Shake", "Loading messages, inline loader, logo hover", "0.2–1s, infinite"],
  ["Scrim fade", "Dialog overlay fades in", "--duration-fade --ease-out"],
  ["Pop in", "Dialog overshoots to 1.03 and settles", "--duration-pop --ease-spring"],
  ["Theme fade", "Background and text color on theme change", "--duration --ease"],
];

const SECTIONS = [
  ["theming", "Theming"],
  ["color", "Color"],
  ["typography", "Typography"],
  ["spacing", "Spacing"],
  ["shape", "Shape & depth"],
  ["motion", "Motion"],
  ["imagery", "Imagery"],
  ["voice", "Voice"],
  ["button", "Button"],
  ["links", "Links"],
  ["card", "Card"],
  ["highlight", "Highlight"],
  ["message", "Message"],
  ["inline-loader", "Inline loader"],
  ["search-bar", "Search bar"],
  ["form", "Form"],
  ["dialog", "Dialog"],
  ["divider", "Divider"],
  ["footer", "Footer"],
  ["theme-toggle", "Theme toggle"],
  ["404", "404 page"],
];

function DialogDemo({ theme }: { theme: ThemeName }) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open {theme} dialog</Button>
      <Dialog
        aria-label={`Example ${theme} dialog`}
        close={() => setOpen(false)}
        showDialog={open}
        theme={theme}
      >
        <h2 style={{ marginTop: 0 }}>Submit a Recommendation</h2>
        <p>
          Dialogs pop in over a scrim, and close with the × button, Escape, or
          a click outside.
        </p>
      </Dialog>
    </>
  );
}

export default function Guidebook() {
  return (
    <div className="container">
      <Head>
        <title>Culturally Irrelevant - The Reviewer's Guidebook</title>
        <meta
          name="description"
          content="The design system behind culturallyirrelevant.net: tokens, foundations, and components."
        />
        <meta
          property="og:title"
          content="Culturally Irrelevant - The Reviewer's Guidebook"
        />
      </Head>

      <main className={styles.main}>
        <div className={styles.backLink} data-cy="guidebook-page">
          <InternalLink href="/">Go Home</InternalLink>
        </div>

        <h1 className="title">The Guidebook</h1>

        <p className="description">
          Culturally Irrelevant's design system: bold, rounded, and
          cartoon-like. Thick ink borders, hard offset shadows, and things that
          wiggle.
        </p>

        <nav aria-label="Guidebook sections">
          <ul className={styles.toc}>
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Foundations */}

        <section className={styles.section} id="theming">
          <h2>Theming</h2>
          <p>
            Every specimen on this page is rendered twice, in a light pane and
            a dark pane, whatever theme the page itself is in. Components never
            check for dark mode. They read semantic tokens such as{" "}
            <code>--color-surface</code>, and the nearest{" "}
            <code>data-theme</code> ancestor decides what those resolve to.
          </p>
          <ul className={styles.notes}>
            <li>
              With no choice stored, the site follows the system color scheme.
            </li>
            <li>
              System dark mode is treated as intent, so the theme toggle hides
              itself there. In light mode, the toggle stores a choice and sets{" "}
              <code>data-theme="dark"</code> on <code>&lt;html&gt;</code>{" "}
              before first paint.
            </li>
            <li>
              Dark mode is not a 1:1 color swap. Red becomes purple, brand
              surfaces trade their red border for ink, the link badge grows to
              fit that border, and photos go grayscale.
            </li>
            <li>
              Color tokens are declared once with{" "}
              <code>light-dark(&lt;light&gt;, &lt;dark&gt;)</code>. It resolves
              against the <code>color-scheme</code> of the element using the
              token, which <code>data-theme</code> sets. Non-color theme values
              (badge size, image filter) can't use it and are
              declared per theme.
            </li>
            <li>
              Component CSS may only use semantic tokens. Stylelint rejects
              literal colors and primitive tokens outside{" "}
              <code>css/global.css</code>.
            </li>
            <li>
              Element defaults in <code>css/global.css</code> sit in{" "}
              <code>@layer base</code>, so any component rule overrides them
              without a specificity fight.
            </li>
            <li>
              Visual tests screenshot every pane on this page with the page in
              light mode and in dark mode, against the same baseline. A
              component that changes with the page around it fails.
            </li>
          </ul>
        </section>

        <section className={styles.section} id="color">
          <h2>Color</h2>
          <p>
            Semantic tokens, resolved live in each theme. Use these in
            components, never the primitives.
          </p>
          <TokenTable tokens={COLOR_TOKENS} />
          <h3>Theme-dependent values</h3>
          <TokenTable kind="value" tokens={VALUE_TOKENS} />
          <h3>Primitive palette</h3>
          <p>The raw colors the semantic tokens point at.</p>
          <div className={styles.palette}>
            {PRIMITIVES.map((name) => (
              <div className={styles.paletteItem} key={name}>
                <span
                  aria-hidden
                  className={styles.chip}
                  style={{ background: `var(${name})` }}
                />
                <code>{name}</code>
                <ComputedValue color name={name} />
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} id="typography">
          <h2>Typography</h2>
          <p>
            The system font stack throughout (<code>--font-sans</code>), with{" "}
            <code>--font-mono</code> for code. Hierarchy comes from size and
            weight; color stays <code>--color-text</code>.
          </p>
          <Specimen wide>
            <div className={styles.typeSample}>
              <span className={styles.typeMeta}>
                .title · --font-size-title, 1.6rem → 4rem fluid
              </span>
              <h1 className="title" style={{ textAlign: "left" }}>
                Recommendation Board
              </h1>
            </div>
            <div className={styles.typeSample}>
              <span className={styles.typeMeta}>
                .description · --font-size-lead, 1.2rem → 1.5rem fluid
              </span>
              <p className="description" style={{ textAlign: "left", margin: 0 }}>
                Four friends shared the unseen, unplayed, and unread.
              </p>
            </div>
            <div className={styles.typeSample}>
              <span className={styles.typeMeta}>Card heading · 1.5rem bold</span>
              <span className={styles.cardHeading}>Trollhunter (2010 Film)</span>
            </div>
            <div className={styles.typeSample}>
              <span className={styles.typeMeta}>Card body · 1.25rem, em attribution</span>
              <span className={styles.cardBody}>
                "Found footage, but make it trolls." <em>- Ben</em>
              </span>
            </div>
            <div className={styles.typeSample}>
              <span className={styles.typeMeta}>Body · 1rem, inline code and link</span>
              <p>
                Body copy with <code>inline code</code> and a{" "}
                <TextLink href="https://github.com/mknepprath/culturally-irrelevant">
                  text link
                </TextLink>
                .
              </p>
            </div>
          </Specimen>
        </section>

        <section className={styles.section} id="spacing">
          <h2>Spacing</h2>
          <p>
            One scale for gaps and margins. Page sections use{" "}
            <code>--spacing-lg</code> on mobile and <code>--spacing-xl</code>{" "}
            from 600px up.
          </p>
          {SPACING.map((size) => (
            <div className={styles.spacingRow} key={size}>
              <span>
                <code>--spacing-{size}</code>
              </span>
              <span
                className={styles.spacingBar}
                style={{ width: `var(--spacing-${size})` }}
              />
            </div>
          ))}
        </section>

        <section className={styles.section} id="shape">
          <h2>Shape &amp; depth</h2>
          <p>
            The signature look: a 4px black border, 10px corners, and a hard
            offset shadow with no blur. Ink stays black in both themes. On
            hover, the shadow doubles and the element rises 2px.
          </p>
          <Specimen wide>
            <div className={styles.shapes}>
              <div className={`${styles.shape} ${styles.shapeBorder}`}>--border</div>
              <div className={`${styles.shape} ${styles.shapeRadius}`}>
                --border-radius
              </div>
              <div className={`${styles.shape} ${styles.shapeShadow}`}>--shadow</div>
              <div className={`${styles.shape} ${styles.shapeShadow2x}`}>
                --shadow-2x
              </div>
              <div className={`${styles.shape} ${styles.shapeLift}`}>hover me</div>
            </div>
          </Specimen>
        </section>

        <section className={styles.section} id="motion">
          <h2>Motion</h2>
          <p>
            Quick and springy. Transitions and dialog animations use the{" "}
            <code>--duration*</code> and <code>--ease*</code> tokens; Stylelint
            rejects literal timings there. Under{" "}
            <code>prefers-reduced-motion</code>, shakes, the dialog pop, the
            2px lift (<code>--translate-up</code>), and the headline tilt are
            switched off.
          </p>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Where</th>
                  <th>Timing</th>
                </tr>
              </thead>
              <tbody>
                {MOTION.map(([name, where, timing]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{where}</td>
                    <td>
                      <code>{timing}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section} id="imagery">
          <h2>Imagery</h2>
          <p>
            Photos get rounded corners and go grayscale in dark mode (
            <code>--image-filter</code>). The logo sits on a brand tile.
          </p>
          <Specimen>
            <img
              alt="Tyler, Ben, Josh, and Dane"
              className={styles.photo}
              src="/gang.jpg"
            />
            <img
              alt="Culturally Irrelevant logo"
              className={styles.logo}
              src="/logo.png"
            />
          </Specimen>
        </section>

        <section className={styles.section} id="voice">
          <h2>Voice</h2>
          <p>
            Loading copy is random and on-brand, often an in-joke for
            dedicated listeners. A sample of the {LOADING_MESSAGES.length}{" "}
            messages:
          </p>
          <ul className={styles.notes}>
            {LOADING_MESSAGES.slice(0, 6).map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </section>

        <Divider />

        {/* Components */}

        <section className={styles.section} id="button">
          <h2>Button</h2>
          <p>
            Flexible width, bold and rounded. Hover and keyboard focus fill with{" "}
            <code>--color-surface-hover</code> and lift. Disabled buttons drop
            to a small shadow and stay put. Keyboard focus on any element also
            draws <code>--focus-ring</code>, offset 3px, in{" "}
            <code>--color-focus</code>.
          </p>
          <Specimen>
            <div className={styles.row}>
              <Button>Submit a Recommendation</Button>
              <Button disabled>Disabled</Button>
            </div>
          </Specimen>
        </section>

        <section className={styles.section} id="links">
          <h2>Links</h2>
          <p>
            <code>InternalLink</code> wraps <code>next/link</code> for
            client-side routing, and <code>ExternalLink</code> is a plain
            anchor. Both look like a full-width button. <code>TextLink</code>{" "}
            is for links inside running text: accent-colored and always
            underlined, since color alone can't mark a link (WCAG 1.4.1).
          </p>
          <Specimen>
            <InternalLink className={styles.fill} href="/">
              Go Home
            </InternalLink>
            <ExternalLink
              className={styles.fill}
              href="https://github.com/mknepprath/culturally-irrelevant"
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub
            </ExternalLink>
            <p style={{ margin: 0 }}>
              He also{" "}
              <TextLink href="http://thirstycatcollection.blogspot.com/">
                blogged
              </TextLink>{" "}
              about things he was passionate about.
            </p>
          </Specimen>
        </section>

        <section className={styles.section} id="card">
          <h2>Card</h2>
          <p>
            One recommendation, shown in a grid. Hover to see the lift and
            headline tilt. Podcast recommendations use the brand surface, can
            carry an audio clip, and show a link badge that swings in at the
            top right. In dark mode they gain an ink outline, and so does the
            badge.
          </p>
          <Specimen>
            <Card
              className={styles.fill}
              medium="Streaming Service"
              message="I <3 Netflix!"
              name="Michael Knepprath"
              recommendation="Netflix"
              year="1997"
            />
            <Card
              className={styles.fill}
              clip={{ url: "/blip-theme.mp3" }}
              isOfficial
              medium="Film"
              message="Found footage, but make it trolls."
              name="Ben Lundsten"
              recommendation="Trollhunter"
              url="https://mknepprath.com"
              year="2010"
            />
          </Specimen>
        </section>

        <section className={styles.section} id="highlight">
          <h2>Highlight</h2>
          <p>
            An inline brand chip. On the home page it names the podcast color,
            which changes with the theme; the <code>.light-only</code> and{" "}
            <code>.dark-only</code> utilities swap the word.
          </p>
          <Specimen>
            <p style={{ margin: 0 }}>
              Podcast recommendations are highlighted in{" "}
              <Highlight>
                <span className="light-only">red</span>
                <span className="dark-only">purple</span>
              </Highlight>
              .
            </p>
          </Specimen>
        </section>

        <section className={styles.section} id="message">
          <h2>Message</h2>
          <p>
            A card-shaped status box. <code>loading</code> shakes until data
            arrives, <code>info</code> sits still (empty search results), and{" "}
            <code>error</code> uses the danger surface.
          </p>
          <Specimen>
            <Message variant="loading">Blowing on the cartridge...</Message>
            <Message>No results match this search</Message>
            <Message variant="error">Failed to load recommendations</Message>
          </Specimen>
        </section>

        <section className={styles.section} id="inline-loader">
          <h2>Inline loader</h2>
          <p>
            Dancing ellipses for a sentence that is still waiting on data, as
            on the About and 404 pages.
          </p>
          <Specimen>
            <p style={{ margin: 0 }}>
              Like that time Dane brought something
              <InlineLoader />
            </p>
          </Specimen>
        </section>

        <section className={styles.section} id="search-bar">
          <h2>Search bar</h2>
          <p>
            The placeholder types out example queries to hint at how flexible
            search is: name, medium, year, or a mix. A result count appears
            once the query narrows the list.
          </p>
          <Specimen wide>
            <SearchBar
              className={styles.row}
              filter=""
              filteredRecommendations={[]}
              recommendations={[]}
              setFilter={() => {}}
              style={{ width: "100%", justifyContent: "center" }}
            />
          </Specimen>
        </section>

        <section className={styles.section} id="form">
          <h2>Form</h2>
          <p>
            Fields share the ink border and radius. Field colors stay light in
            both themes for legibility. Errors appear after a field is touched,
            and submit stays disabled until required fields are filled. Error
            text uses <code>--color-error-text</code>, which stays distinct from
            body text in dark mode.
          </p>
          <Specimen>
            <Form />
          </Specimen>
          <h3>Error state</h3>
          <Specimen>
            <Form showErrors />
          </Specimen>
        </section>

        <section className={styles.section} id="dialog">
          <h2>Dialog</h2>
          <p>
            Pops in over a translucent scrim. It renders in a portal outside
            the page, so it takes an explicit <code>theme</code> when it must
            differ from the site theme.
          </p>
          <Specimen>{(theme) => <DialogDemo theme={theme} />}</Specimen>
        </section>

        <section className={styles.section} id="divider">
          <h2>Divider</h2>
          <p>A short, thick, rounded rule in the accent color.</p>
          <Specimen center>
            <Divider />
          </Specimen>
        </section>

        <section className={styles.section} id="footer">
          <h2>Footer</h2>
          <Specimen wide>
            <Footer />
          </Specimen>
        </section>

        <section className={styles.section} id="theme-toggle">
          <h2>Theme toggle</h2>
          <p>
            A floating button at the top right of every page, from 600px up. It
            is hidden when the system is already in dark mode. Floating buttons
            sit above page content.
          </p>
        </section>

        <section className={styles.section} id="404">
          <h2>404 page</h2>
          <p>
            A full-bleed photo with a brand panel in the corner, including a
            random recommendation as a little treat. Clicking the photo goes
            home.
          </p>
          <Specimen>
            <div className={styles.panel}>
              <h4>404 - Page Not Found</h4>
              <p>
                Have you checked out <a href="#404">Song of the Sea</a> yet?
              </p>
            </div>
          </Specimen>
          <InternalLink href="/404">Visit the 404 page</InternalLink>
        </section>

        <Divider />

        <p>
          Thanks for visiting Culturally Irrelevant! If you have suggestions,
          please{" "}
          <TextLink href="https://github.com/mknepprath/culturally-irrelevant/issues">
            open an issue on GitHub
          </TextLink>
          . 😄
        </p>
        <p>- Michael</p>
      </main>

      <Footer />
    </div>
  );
}
