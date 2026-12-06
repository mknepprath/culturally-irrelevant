import Head from "next/head";
import useSWR from "swr";

import Divider from "../components/divider";
import Footer from "../components/footer";
import InlineLoader from "../components/inline-loader";
import InternalLink from "../components/internal-link";
import TextLink from "../components/text-link";

import fetcher from "../libs/fetch";
import randomInteger from "../libs/random-integer";
import type { Recommendation } from "../libs/types";

import styles from "./about.module.css";

export default function About() {
  const { data: recommendations, error } = useSWR<Recommendation[]>(
    "/api/recommendations",
    fetcher
  );

  const podcastRecommendations = recommendations
    ? recommendations.filter((rec) => rec.isOfficial)
    : [];
  const index = randomInteger(0, podcastRecommendations.length - 1);
  const recommendationString = podcastRecommendations.length
    ? `, like that time
  ${podcastRecommendations[index].name.split(" ")[0]} brought
  ${podcastRecommendations[index].recommendation}`
    : "";

  return (
    <div className="container" data-cy="about-page">
      <Head>
        <title>Culturally Irrelevant - About the Irrelevant Podcast</title>
        <meta
          name="description"
          content="Culturally Irrelevant is a now-defunct podcast hosted by four friends
          who brought overlooked goodies in pop culture to share with each other
          and their listeners."
        />
        <meta
          property="og:title"
          content="Culturally Irrelevant - About the Irrelevant Podcast"
        />
      </Head>

      <main>
        <div className={styles.buttonWrapper}>
          <InternalLink href="/">
            Go Home
          </InternalLink>
        </div>

        <img
          alt="Tyler, Ben, Josh, and Dane, the hosts of Culturally Irrelevant"
          className={styles.ciGang}
          src="/gang.jpg"
        />

        <h1 className="title">About the Podcast</h1>

        <p className="description">
          {`We are Culturally Irrelevant, a now-defunct podcast hosted by four friends
          who shared overlooked goodies in pop culture with each other
          and our listeners${recommendationString}`}
          {recommendations ? "." : <InlineLoader />}
        </p>

        <InternalLink cypressattr="mixtape-link" href="/mixtape">
          Listen to the Mixtape
        </InternalLink>

        <p className="description">
          In a typical episode, each host brought one movie or video game or
          comic book, etc, and gave a spoiler-free overview of it. At the end of
          the episode, the gang debated about which of them brought the most
          irrelevant topic, and which brought the most relevant.
        </p>

        <div className={styles.grid}>
          <div className={styles.gridItem}>
            <img
              alt="Tyler Driscoll"
              className={styles.dane}
              src="/tyler.jpg"
            />
            <p className="description">
              <b>
                <TextLink href="https://twitter.com/NerdAtWar">Tyler Driscoll</TextLink>
              </b>
              <br />
              Born in the cold of Michigan and shown Star Wars by his father;
              Tyler developed into a full-blown nerd. Star Wars, Marvel, and
              cinema galore. I'm Tyler.
            </p>
          </div>

          <div className={styles.gridItem}>
            <img
              alt="Ben Lundsten"
              className={styles.dane}
              src="/ben.jpg"
            />
            <p className="description">
              <b>
                <TextLink href="https://twitter.com/benlundsten">Ben Lundsten</TextLink>
              </b>
              <br />A father of two future superheroes and a victim of male
              pattern baldness. His specialties are Halo 1 and films you've
              never heard of.
            </p>
          </div>

          <div className={styles.gridItem}>
            <img
              alt="Josh Wierschke"
              className={styles.dane}
              src="/josh.jpg"
            />
            <p className="description">
              <b>
                <TextLink href="https://twitter.com/JoshWWhat">Josh Wierschke</TextLink>
              </b>
              <br />
              Your friendly neighborhood Josh has been reading comics since
              before he could… well, read. But this nerd won't be put in a box.
            </p>
          </div>

          <div className={styles.gridItem}>
            <img
              alt="Dane"
              className={styles.dane}
              src="/dane.jpg"
            />
            <p className="description">
              <b>
                <TextLink href="http://thirstycatcollection.blogspot.com/">Dane Christenson</TextLink>
              </b>
              <br />
              An unapologetic Sega fanboy from WI who always roots for the
              underdog, making him the most irrelevant of the bunch. P.S.
              Stanley Kubrick.
            </p>
          </div>
        </div>

        <Divider />

        <p className="description">
          In April 2020, we lost our friend and cohost, Dane, who filled every
          room he entered with joy and laughter. He loved long-forgotten movies
          and video games and was a driving force behind this podcast's
          existence. He also{" "}
          <TextLink href="http://thirstycatcollection.blogspot.com/">blogged</TextLink>{" "}
          about things he was passionate about and enjoyed{" "}
          <TextLink href="https://www.instagram.com/moon.beam.photo/">photography</TextLink>
          .
        </p>
        <img alt="Dane" className={styles.dane} src="/dane.jpg" />
        <p className="description">We will miss him.</p>
      </main>

      <Footer />

    </div>
  );
}
