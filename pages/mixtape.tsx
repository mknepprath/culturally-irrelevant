import Head from "next/head";
import useSWR from "swr";

import Footer from "../components/footer";
import InternalLink from "../components/internal-link";
import Message from "../components/message";
import Player from "../components/player";
import TextLink from "../components/text-link";

import { LOADING_MESSAGES } from "../libs/constants";
import fetcher from "../libs/fetch";
import shuffle from "../libs/shuffle";
import type { Clip } from "../libs/types";

import styles from "./mixtape.module.css";

export default function Mixtape() {
  const { data: clips } = useSWR<Clip[]>("/api/player-clips", fetcher);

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

        {clips ? (
          <div className={styles.player}>
            <Player clips={clips} />
          </div>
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
