import Head from "next/head";
import Link from "next/link";

import InlineLoader from "../components/inline-loader";

import randomInteger from "../libs/random-integer";

import type { Recommendation } from "../libs/types";
import { useRecommendations } from "../libs/use-airtable";
import styles from "./404.module.css";

export default function Custom404() {
  const { recommendations, unavailable } = useRecommendations();

  let rec: Recommendation | undefined;

  if (recommendations) {
    const index = randomInteger(0, recommendations.length - 1);
    rec = recommendations[index];
  }

  return (
    <>
      <Head>
        <title>Culturally Irrelevant - Page Not Found</title>
      </Head>
      <Link href="/">
        <img
          alt="A photo of a broken robot, signifying the fact that you've reached a error page."
          className={styles.error}
          src="/error.jpg"
        />
      </Link>

      <div className={styles.content} data-cy="404-page">
        <h1>404 - Page Not Found</h1>
        {rec ? (
          <p>
            Have you checked out <a href={rec.url}>{rec.recommendation}</a> yet?
          </p>
        ) : unavailable || recommendations ? (
          <p>
            <Link href="/">Head back home.</Link>
          </p>
        ) : (
          <InlineLoader className={styles.loader} />
        )}
      </div>
    </>
  );
}
