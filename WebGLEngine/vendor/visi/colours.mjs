// vendor/visi -- joshkim456/visi src/core/colours.ts at a33c738 (MIT, see LICENSE). MODIFIED: TypeScript types erased
// (node's stripTypeScriptTypes, "strip" mode, then the blank space it leaves trimmed) and ".ts" imports named ".mjs". No other change.
// The colours option: a turn round the colour wheel, a tint, and a developer's
// own colours for the feelings they name. Worked out once, when a visi is
// made. No React, no DOM.
import { HEAD_RAMP } from "./data.mjs";
import { FEELINGS, FEELING_NAMES, bodyFrom, turned,                                } from "./feelings.mjs";

/** The share of the tint in every colour. */
export const TINT_SHARE = 0.35;
/** The share of a feeling's own list that the head takes, crown to chin. The body takes the rest. */
const HEAD_SHARE = 0.5;

const PARTS = ["turn", "tint", "feelings"];
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const shown = (value         ) => (typeof value === "string" ? `"${value}"` : String(value));

/** A hex string as a colour. `where` names it in the error. */
function rgbFrom(hex         , where        )      {
  if (typeof hex !== "string" || !HEX.test(hex)) throw new Error(`visi: ${where} is ${shown(hex)}. It must be a hex colour such as "#3b6cff"`);
  const digits = hex.length === 4 ? [...hex.slice(1)].map((digit) => digit + digit).join("") : hex.slice(1);
  const part = (at        ) => parseInt(digits.slice(at, at + 2), 16) / 255;
  return [part(0), part(2), part(4)];
}

/** A colour `share` of the way from one colour to another. */
const mixed = (from     , to     , share        )      => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, from[2] + (to[2] - from[2]) * share];

/** The colour at a place along a list, 0 at its first colour and 1 at its last. */
function along(list                , place        )      {
  const at = Math.min(1, Math.max(0, place)) * (list.length - 1);
  const before = Math.floor(at);
  return mixed(list[before], list[Math.min(list.length - 1, before + 1)], at - before);
}

/**
 * The feelings a visi shows, with its colours option applied. A feeling's own
 * colours come first, then the turn, then the tint. Without the option these
 * are the designed feelings themselves. Throws when the option is wrong.
 */
export function feelingsWith(colours                     )                               {
  if (colours === undefined) return FEELINGS;
  if (colours === null || typeof colours !== "object" || Array.isArray(colours)) throw new Error("visi: colours must be an object with any of turn, tint and feelings");
  for (const part of Object.keys(colours)) if (!PARTS.includes(part)) throw new Error(`visi: colours has no part named "${part}". Its parts are turn, tint and feelings`);
  const { turn, tint, feelings } = colours;
  if (turn !== undefined && !(typeof turn === "number" && Number.isFinite(turn))) throw new Error(`visi: colours.turn is ${shown(turn)}. It must be a number of degrees`);
  const towards = tint === undefined ? null : rgbFrom(tint, "colours.tint");
  if (feelings !== undefined && (feelings === null || typeof feelings !== "object" || Array.isArray(feelings))) throw new Error("visi: colours.feelings must be an object of feelings, each with a list of hex colours");
  const own                                      = {};
  for (const [name, list] of Object.entries(feelings ?? {})) {
    if (!(FEELING_NAMES                     ).includes(name)) throw new Error(`visi: colours.feelings has no feeling named "${name}". The feelings are ${FEELING_NAMES.join(", ")}`);
    if (!Array.isArray(list)) throw new Error(`visi: colours.feelings.${name} is ${shown(list)}. It must be a list of two or more hex colours`);
    if (list.length < 2) throw new Error(`visi: colours.feelings.${name} has ${list.length === 1 ? "1 colour" : "no colours"}. It needs two or more`);
    own[name               ] = list.map((hex, i) => rgbFrom(hex, `colours.feelings.${name}[${i}]`));
  }

  /** A flat list of colours, each turned and then tinted. A step that was not asked for is skipped. */
  const changed = (flat          ) => {
    const out           = [];
    for (let i = 0; i < flat.length; i += 3) {
      let colour      = [flat[i], flat[i + 1], flat[i + 2]];
      if (turn !== undefined) colour = turned(colour, turn);
      if (towards) colour = mixed(colour, towards, TINT_SHARE);
      out.push(...colour);
    }
    return out;
  };

  const out = {}                                ;
  for (const name of FEELING_NAMES) {
    const list = own[name];
    const designed = FEELINGS[name];
    if (!list && turn === undefined && !towards) {
      out[name] = designed;
      continue;
    }
    // The head's stops run over the first share of the list. The chest starts where the chin ends.
    const ramp = list ? HEAD_RAMP.flatMap((_, i) => along(list, (HEAD_SHARE * i) / (HEAD_RAMP.length - 1))) : designed.ramp;
    const body = list ? bodyFrom(along(list, HEAD_SHARE), along(list, (1 + HEAD_SHARE) / 2), along(list, 1)) : designed.body;
    out[name] = { ...designed, ramp: changed(ramp), body: changed(body) };
  }
  return out;
}
