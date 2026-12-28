import React from "react";
import Head from "next/head";
import Link from "next/link";

import Button from "../components/button";
import Card from "../components/card";
import Dialog from "../components/dialog";
import FloatingActionButton from "../components/fab";
import Footer from "../components/footer";
import Form from "../components/form";
import Highlight from "../components/highlight";
import InternalLink from "../components/internal-link";
import Message from "../components/message";
import SearchBar from "../components/search-bar";

import { LOADING_RECOMMENDATIONS } from "../libs/constants";
import filterRecommendations from "../libs/filter";
import randomInteger from "../libs/random-integer";
import shuffle from "../libs/shuffle";
import { useRecommendations } from "../libs/use-airtable";

import styles from "./index.module.css";

export default function Home() {
  const [showDialog, setShowDialog] = React.useState(false);
  const open = () => setShowDialog(true);
  const close = () => setShowDialog(false);

  const [numberOfCards, setNumberOfCards] = React.useState(16);

  const [filter, setFilter] = React.useState("");
  const { recommendations, isSaved, unavailable } = useRecommendations();
  const filteredRecommendations =
    filter.toLowerCase() === "surprise me" && recommendations?.length
      ? [recommendations[randomInteger(0, recommendations.length - 1)]]
      : filterRecommendations(filter, recommendations);

  return (
    <div className="container" data-cy="home-page">
      <Head>
        <title>Culturally Irrelevant - Recommendations Board</title>
        <meta
          name="description"
          content="Hello and welcome to Culturally Irrelevant! This website is based on a
          podcast where four friends shared and discussed the unseen, unplayed,
          unread, and all-around overlooked in movies, video games, comic books
          and whatever else they could come up with."
        />
        <meta
          property="og:title"
          content="Culturally Irrelevant - Recommendations Board"
        />
      </Head>

      <main>
        <Link href="/about">
          <img
            alt="Culturally Irrelevant logo"
            className={styles.logo}
            src="/logo.png"
          />
        </Link>

        <h1 className="title">Recommendation Board</h1>

        <p className="description">
          Hello and welcome to Culturally Irrelevant! This website is based on a
          podcast where four friends shared and discussed the unseen, unplayed,
          unread, and all-around overlooked in movies, video games, comic books
          and whatever else they could come up with.
        </p>

        {/* For learning, teaching, sharing and remembering. */}

        <InternalLink
          className={styles.aboutLink}
          cypressattr="about-link"
          href="/about"
        >
          About the Podcast
        </InternalLink>

        <p className="description">
          The podcast may be over but we still want to give you a platform for
          sharing your favorite overlooked goodies in pop culture. If you have a
          recommendation to share, please do! We'd love to check it out.
        </p>

        <Button
          className={styles.desktopRecommendLink}
          onClick={open}
        >
          Submit a Recommendation
        </Button>

        <InternalLink
          className={styles.mobileRecommendLink}
          href="/recommend"
        >
          Submit a Recommendation
        </InternalLink>

        <p className="description">
          All of the recommendations made on the Culturally Irrelevant podcast
          are highlighted in{" "}
          <Highlight>
            <span className="light-only">red</span>
            <span className="dark-only">purple</span>
          </Highlight>{" "}
          below.
        </p>

        {unavailable ? (
          <Message className={styles.message}>
            Recommendations are temporarily unavailable. Please check back
            later.
          </Message>
        ) : null}

        {isSaved ? (
          <Message className={styles.message}>
            Live recommendations are temporarily unavailable. Showing a saved
            copy.
          </Message>
        ) : null}

        {!recommendations && !unavailable ? (
          <Message
            className={styles.message}
            suppressHydrationWarning
            variant="loading"
          >
            {shuffle(LOADING_RECOMMENDATIONS)[0]}
          </Message>
        ) : null}

        {recommendations ? (
          <>
            <SearchBar
              className={styles.filter}
              filter={filter}
              filteredRecommendations={filteredRecommendations}
              recommendations={recommendations}
              setFilter={setFilter}
            />

            {filteredRecommendations.length > 0 ? (
              <div className={styles.grid} data-cy="home-grid">
                {filteredRecommendations.slice(0, numberOfCards).map((rec) => (
                  <Card
                    clip={rec.clip}
                    key={rec.id}
                    medium={rec.medium}
                    message={rec.message}
                    name={rec.name}
                    isOfficial={rec.isOfficial}
                    recommendation={rec.recommendation}
                    url={rec.url}
                    year={rec.year}
                  />
                ))}
              </div>
            ) : (
              <Message>No results match this search</Message>
            )}

            {filteredRecommendations.length > numberOfCards ? (
              <Button
                onClick={() =>
                  setNumberOfCards((numberOfCards) => numberOfCards + 32)
                }
              >
                Load More
              </Button>
            ) : null}
          </>
        ) : null}
      </main>

      <Footer />

      <Dialog
        aria-label="Form for submitting a recommendation"
        close={close}
        showDialog={showDialog}
      >
        <h2 className={styles.h2}>Submit a Recommendation</h2>
        <p>
          Please share your favorite unseen, unplayed, unread, and all-around
          overlooked in movies, video games, comic books, etc!{" "}
        </p>

        <Form />
      </Dialog>

      <FloatingActionButton>
        <Button onClick={open}>
          Submit a Recommendation
        </Button>
      </FloatingActionButton>
    </div>
  );
}
