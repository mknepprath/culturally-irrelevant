import Head from "next/head";
import { useRouter } from "next/router";
import useSWR from "swr";

import Card from "../../components/card";
import Footer from "../../components/footer";
import InternalLink from "../../components/internal-link";
import Message from "../../components/message";
import fetcher from "../../libs/fetch";
import { useRecommendations } from "../../libs/use-airtable";
import styles from "../index.module.css";

interface EpisodeData {
  audio: { url: string };
  date?: string;
  episode: string;
  name: string;
}

export default function Episode() {
  const { query } = useRouter();
  const { data, error } = useSWR<EpisodeData>(
    () => query.id && `/api/episode/${query.id}`,
    fetcher
  );
  const { recommendations, unavailable } = useRecommendations();
  const episodeRecommendations = recommendations?.filter(
    (rec) => rec.episode === data?.episode
  );

  if (error || !data) {
    return (
      <div className="container">
        <main>
          {error ? (
            <Message variant="error">{error.message}</Message>
          ) : (
            <Message variant="loading">Loading...</Message>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="container">
      <Head>
        <title>
          #{data.episode} - {data.name}
        </title>
        <meta property="og:title" content={`#${data.episode} - ${data.name}`} />
      </Head>

      <main>
        <div className={styles.goHome}>
          <InternalLink href="/episodes">All Episodes</InternalLink>
        </div>

        <Card
          clip={data.audio}
         
          medium="Episode"
          recommendation={`#${data.episode} - ${data.name}`}
          style={{ marginBottom: "1.5rem", width: "100%" }}
          year={data.date}
        />
        {unavailable ? (
          <Message>
            Recommendations for this episode are temporarily unavailable.
          </Message>
        ) : null}
        <div className={styles.grid} data-cy="home-grid">
          {episodeRecommendations?.map((rec) => (
            <Card
              clip={rec.clip}
             
              key={rec.id}
              medium={rec.medium}
              message={rec.message}
              name={`${rec.name} ${rec.winner ? "🏆" : ""}`}
              isOfficial={rec.isOfficial}
              recommendation={rec.recommendation}
              url={rec.url}
              year={rec.year}
            />
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
