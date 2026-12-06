import Head from "next/head";

import Footer from "../components/footer";
import InternalLink from "../components/internal-link";
import { EPISODES } from "../libs/constants";

import styles from "./episodes.module.css";

export default function Episodes() {
  return (
    <div className="container" data-cy="episodes-page">
      <Head>
        <title>Culturally Irrelevant - Episodes</title>
        <meta
          name="description"
          content="Culturally Irrelevant is a now-defunct podcast hosted by four friends
          who brought overlooked goodies in pop culture to share with each other
          and their listeners."
        />
        <meta property="og:title" content="Culturally Irrelevant - Episodes" />
      </Head>

      <main>
        <div className={styles.linkWrapper}>
          <InternalLink href="/">Go Home</InternalLink>
        </div>

        <h1 className="title">Episodes</h1>

        <ol className={styles.list}>
          {EPISODES.map((data, index) => (
            <li key={data.episode}>
              <InternalLink href={`/episode/${index + 1}`}>
                {`#${data.episode} - ${data.title}`}
              </InternalLink>
            </li>
          ))}
        </ol>
      </main>

      <Footer />
    </div>
  );
}
