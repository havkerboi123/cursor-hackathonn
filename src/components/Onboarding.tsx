import { useState } from "react";
import { ALL_BRANDS } from "../lib/products";
import type { Brand, Gender, Profile } from "../lib/types";
import Wordmark from "./Wordmark";

const GENDERS: Gender[] = ["Menswear", "Womenswear", "Everything"];

/** First-run screen. The answers seed the taste model (see prefsFromProfile). */
export default function Onboarding({
  onDone,
}: {
  onDone: (p: Profile) => void;
}) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Gender>("Menswear");
  const [favBrands, setFavBrands] = useState<Brand[]>([]);

  const ready = name.trim().length > 0 && favBrands.length > 0;

  function toggleBrand(b: Brand) {
    setFavBrands((prev) =>
      prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b],
    );
  }

  function submit() {
    if (!ready) return;
    onDone({
      name: name.trim(),
      age: age ? Number(age) : null,
      gender,
      favBrands,
    });
  }

  return (
    <div className="onb">
      <form
        className="onb-card"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Wordmark className="onb-logo" />
        <h1>Let’s set up your feed</h1>
        <p className="muted">
          Four quick things — the deck starts tuned to you and keeps learning as
          you swipe.
        </p>

        <label className="fld">
          <span>Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ayesha"
            autoFocus
          />
        </label>

        <label className="fld">
          <span>Age</span>
          <input
            value={age}
            onChange={(e) =>
              setAge(e.target.value.replace(/\D/g, "").slice(0, 2))
            }
            inputMode="numeric"
            placeholder="24"
          />
        </label>

        <fieldset className="fld">
          <span>Shopping for</span>
          <div className="chips">
            {GENDERS.map((g) => (
              <button
                type="button"
                key={g}
                className={"chip" + (gender === g ? " on" : "")}
                aria-pressed={gender === g}
                onClick={() => setGender(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="fld">
          <span>Favourite stores · pick at least one</span>
          <div className="chips">
            {ALL_BRANDS.map((b) => (
              <button
                type="button"
                key={b}
                className={"chip" + (favBrands.includes(b) ? " on" : "")}
                aria-pressed={favBrands.includes(b)}
                onClick={() => toggleBrand(b)}
              >
                {b}
              </button>
            ))}
          </div>
        </fieldset>

        <button className="primary wide" type="submit" disabled={!ready}>
          Start swiping
        </button>
      </form>
    </div>
  );
}
