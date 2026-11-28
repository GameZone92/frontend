import { ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import belt from '../../../assets/games/jade/assets/images/belt.png';
import roundAmethyst from '../../../assets/games/jade/assets/images/stones/round-amethyst.png';
import roundEmpty from '../../../assets/games/jade/assets/images/stones/round-empty.png';
import roundGarnet from '../../../assets/games/jade/assets/images/stones/round-garnet.png';
import roundJade from '../../../assets/games/jade/assets/images/stones/round-jade.png';
import roundTopaz from '../../../assets/games/jade/assets/images/stones/round-topaz.png';
import {
  DollarIcon,
  StageStatus,
  cn,
  formatMoney,
  formatMultiplier,
} from '../../core';
import { FEED_MS, batchPace, useJadeStore } from '../store/jadeStore';
import type { JadeGrade } from '../types';
import { CAVE_TINT, JADE_LEVEL_1_GEMS, LIT_VEINS } from '../utils/jade';
import { JadeBatch } from './JadeBatch';
import { JadeStone } from './JadeStone';
import './jade.css';
import jade_bg from "../../../assets/games/jade/assets/images/jade_bg.png"

/** Payout icons: the cut half each find leaves on the belt. */
const ODD_ICON: Record<JadeGrade, string> = {
  stone: roundEmpty,
  garnet: roundGarnet,
  amethyst: roundAmethyst,
  topaz: roundTopaz,
  jade: roundJade,
};

export function JadeStatus() {
  const status = useJadeStore((s) => s.status);
  const gem = useJadeStore((s) => s.currentGem);

  if (status === 'cutting') {
    return (
      <StageStatus tone="info" live>
        Cutting…
      </StageStatus>
    );
  }
  // The find stays up while the belt carries its stone off.
  if ((status === 'revealed' || status === 'feeding') && gem) {
    return (
      <StageStatus
        tone={
          gem.multiplier === 0 ? 'loss' : gem.multiplier >= 10 ? 'gold' : 'win'
        }
      >
        {gem.multiplier === 0
          ? 'Empty stone'
          : `${gem.name} ${formatMultiplier(gem.multiplier)}`}
      </StageStatus>
    );
  }
  return <StageStatus>Cut the Stone</StageStatus>;
}

/**
 * A batch's tally on the belt's rim: its winnings so far, and how many of each
 * find, the latest one's multiplier popping up over its count.
 */
function JadeTally() {
  const batch = useJadeStore((s) => s.batch);
  const cut = useJadeStore((s) => s.batchCut);
  const bet = useJadeStore((s) => s.batchBet);
  if (batch.length < 2) return null;

  const found = batch.slice(0, cut);
  const latest = found[found.length - 1];
  const won = found.reduce(
    (sum, g) => sum + Math.round(bet * g.multiplier * 100) / 100,
    0,
  );

  return (
    <div className="g-jade-tally" aria-label="Batch tally">
      <span className="g-jade-tally-won">
        <span className="g-jade-tally-coin">
          <DollarIcon />
        </span>
        {formatMoney(won)}
      </span>
      {JADE_LEVEL_1_GEMS.map((g) => {
        const count = found.filter((f) => f.id === g.id).length;
        if (!count) return null;
        return (
          <span key={g.id} className="g-jade-tally-gem">
            {latest?.id === g.id ? (
              <span
                key={cut}
                className={cn(
                  'g-jade-tally-pop',
                  g.multiplier === 0 && 'is-empty',
                )}
              >
                {formatMultiplier(g.multiplier)}
              </span>
            ) : null}
            <img
              src={ODD_ICON[g.id]}
              alt={g.name}
              draggable={false}
              className="g-jade-tally-icon"
            />
            +{count}
          </span>
        );
      })}
    </div>
  );
}

/** Dust motes drifting up through the lamp light: left %, delay, duration, size. */
const MOTES = [
  [18, 0, 9, 3],
  [27, 2.4, 11, 2],
  [36, 5.1, 8, 3],
  [44, 1.2, 12, 2],
  [52, 3.8, 10, 4],
  [58, 6.5, 9, 2],
  [64, 0.6, 11, 3],
  [71, 4.4, 8, 2],
  [79, 2, 12, 3],
  [86, 7, 10, 2],
  [31, 8.2, 9, 2],
  [67, 9, 10, 3],
] as const;

export function JadeStage() {
  const status = useJadeStore((s) => s.status);
  const isRequesting = useJadeStore((s) => s.isRequesting);
  const gem = useJadeStore((s) => s.currentGem);
  const stoneNo = useJadeStore((s) => s.stoneNo);
  const cutStone = useJadeStore((s) => s.cutStone);
  const nextStone = useJadeStore((s) => s.nextStone);
  const batch = useJadeStore((s) => s.batch);
  const batchMoved = useJadeStore((s) => s.batchMoved);
  const batchAt = useJadeStore((s) => s.batchAt);
  const batchCut = useJadeStore((s) => s.batchCut);
  const batchCount = useJadeStore((s) => s.batchCount);
  const beltSteps = useJadeStore((s) => s.beltSteps);

  const feeding = status === 'feeding';
  // The cut stone's find, until the next stone is in place.
  const find = (status === 'revealed' || feeding) && gem ? gem : null;
  const lit = find ? LIT_VEINS[find.id] : 0;
  // While the belt feeds, the cut stone rides off as the next one rides in.
  const riders = feeding ? [stoneNo - 1, stoneNo] : [stoneNo];
  // Stones on the belt: those being cut or just cut, else the next ones waiting.
  const onBelt = batch.length || batchCount;
  // Rays behind a lone stone's rarer finds
  const rays =
    status === 'revealed' && onBelt === 1 && find && find.multiplier >= 2
      ? find
      : null;
  // Cutting a batch, the belt brings the first stone in from off its end, then
  // moves a step per stone; otherwise a whole feed.
  const pace = batch.length > 1 ? batchPace(batch.length) : null;
  const beltMs =
    status === 'cutting' && pace
      ? batchAt === 0
        ? pace.lead
        : pace.ride
      : FEED_MS;

  return (
    <div
      className={cn(
        'g-jade-scene',
        // A batch's two lanes need a deeper belt
        onBelt > 1 && 'is-batch',
        lit > 0 && 'is-lit',
        find?.id === 'jade' && 'is-jackpot',
      )}
      style={
        {
          // Lamp light until a gem is found, then the gem's colour.
          '--g-jade-find':
            find && lit > 0 ? find.color : 'var(--g-jade-lamp, #ffd9a0)',
          '--g-jade-tint': find ? CAVE_TINT[find.id] : 0,
          '--g-jade-feed': `${FEED_MS}ms`,
          '--g-jade-stone-no': stoneNo,
          '--g-jade-belt-steps': beltSteps,
          '--g-jade-belt-ms': `${beltMs}ms`,
        } as CSSProperties
      }
    >


      <img src={jade_bg} alt="" className="absolute -top-12.5 h-full w-full" aria-hidden />
      {/* Mine backdrop, off for now: <JadeMine lit={lit} cutting={status === 'cutting'} /> */}
      <div className="g-jade-tint" aria-hidden />
      <div className="g-jade-motes" aria-hidden>
        {MOTES.map(([left, delay, duration, size], i) => (
          <span
            key={i}
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          />
        ))}
      </div>

      <div className="g-jade-belt" aria-hidden>
        <img src={belt} alt="" className="g-jade-belt-img" draggable={false} />
        <div className="g-jade-belt-tread" />
      </div>
      <JadeTally />

      <div className="g-jade-bench">
        {rays ? (
          <div key={`rays-${rays.id}`} className="g-jade-rays" aria-hidden />
        ) : null}
        <div className="g-jade-track">
          {riders.map((no) => {
            const leaving = no < stoneNo;
            // The stones riding in are fresh; the ones riding off, those just cut (or skipped).
            const fresh = feeding && !leaving;
            const count = fresh ? batchCount : onBelt;
            return (
              <div
                key={no}
                className={cn('g-jade-rider', leaving && 'is-leaving')}
              >
                {/* A batch is cut from the bet button only, never by clicking its stones */}
                {count > 1 ? (
                  <JadeBatch
                    count={count}
                    gems={fresh ? [] : batch}
                    moved={fresh ? 0 : batchMoved}
                    at={fresh ? 0 : batchAt}
                    cut={fresh ? 0 : batchCut}
                    seed={no}
                  />
                ) : (
                  <div className="g-jade-stone-wrap">
                    <JadeStone
                      status={leaving ? 'revealed' : feeding ? 'idle' : status}
                      gem={gem}
                      seed={no}
                      onCut={cutStone}
                      canCut={
                        !leaving && status === 'idle' && !isRequesting
                      }
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* What a stone can hold; the latest find lights up */}
      <ol className="g-jade-odds" aria-label="Payouts">
        {JADE_LEVEL_1_GEMS.map((g) => (
          <li
            key={g.id}
            className={cn('g-jade-odd', find?.id === g.id && 'is-hit')}
            style={{ '--g-jade-odd': g.color } as CSSProperties}
            title={`${g.name}: ${+(g.chance * 100).toFixed(1)}% chance`}
          >
            <img
              src={ODD_ICON[g.id]}
              alt={g.name}
              draggable={false}
              className="g-jade-odd-icon"
            />
            <span className="g-jade-odd-mult">{g.multiplier}×</span>
          </li>
        ))}
      </ol>

      {/* Skip to the next stone: the belt carries this one off, cut or not.
          A batch has no stone waiting to skip. */}
      {batchCount === 1 ? (
        <button type="button" className="g-jade-next" onClick={nextStone}>
          Next
          <ChevronRight className="size-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
