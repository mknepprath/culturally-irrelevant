import Head from "next/head";

import Footer from "../components/footer";
import InternalLink from "../components/internal-link";
import Message from "../components/message";
import Player from "../components/player";
import TextLink from "../components/text-link";

import { LOADING_MESSAGES } from "../libs/constants";
import shuffle from "../libs/shuffle";
import { useClips } from "../libs/use-airtable";

import styles from "./mixtape.module.css";

export default function Mixtape() {
  const { clips, unavailable } = useClips();

  return (
    <div className="container">
      <Head>
        <title>Culturally Irrelevant - The Irrelevant Mixtape</title>
        <meta
          name="description"
          content="The Culturally Irrelevant highlight reel, including recommendations
          and other fun hijinks."
        />
        <meta
          property="og:title"
          content="Culturally Irrelevant - The Irrelevant Mixtape"
        />
      </Head>

      <main>
        <div className={styles.buttonWrapper} data-cy="mixtape-page">
          <InternalLink href="/">Go Home</InternalLink>
        </div>

        <img
          alt="Tyler, Ben, Josh, and Dane, the hosts of Culturally Irrelevant"
          className={styles.ciGang}
          src="/gang.jpg"
        />

        <h1 className="title">The Irrelevant Mixtape</h1>

        <p className="description">
          Hit play to listen to highlights from the Culturally Irrelevant
          podcast, including recommendations and other fun hijinks. A special
          thanks to <TextLink href="https://roccow.bandcamp.com/">RoccoW</TextLink>{" "}
          for providing our{" "}
          <TextLink href="https://soundcloud.com/roccow/break-a-leg">
            theme music
          </TextLink>
          .
        </p>

        {clips?.length ? (
          <div className={styles.player}>
            <Player clips={clips} />
          </div>
        ) : unavailable || clips ? (
          <Message>
            The mixtape is temporarily unavailable. Please check back later.
          </Message>
        ) : (
          <Message suppressHydrationWarning variant="loading">
            {shuffle(LOADING_MESSAGES)[0]}
          </Message>
        )}
      </main>

      <Footer />
    </div>
  );
}
