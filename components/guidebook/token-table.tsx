import ComputedValue from "./computed-value";
import Swatch from "./swatch";

import styles from "./guidebook.module.css";

export interface Token {
  name: string;
  usage: string;
}

interface TokenTableProps {
  tokens: Token[];
  /** Color tokens get a swatch; others print their value only. */
  kind?: "color" | "value";
}

export default function TokenTable({ tokens, kind = "color" }: TokenTableProps) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Token</th>
            <th>Light</th>
            <th>Dark</th>
            <th>Used for</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map(({ name, usage }) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              {(["light", "dark"] as const).map((theme) => (
                <td data-theme={theme} key={theme}>
                  {kind === "color" ? (
                    <Swatch name={name} />
                  ) : (
                    <ComputedValue name={name} />
                  )}
                </td>
              ))}
              <td>{usage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
