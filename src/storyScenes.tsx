// EXAMPLE scenes for the sample story in script/story.json (a made-up bakery supplier).
// Scene Sn here pairs with story entry "sn": same order, same count. Replace all of this with your own story.
// Beats use at(0.3) = "30% of the way through the scene", so animation follows the voice-over.
import React from 'react';
import {Bubble, Door, HAND, K, MARKER, Person, Pop, Shield, Sketch, Stroke, Sun, Txt, Underline, rr, useAt} from './sketch';

const GROUND = 930; // y of the floor line in the 1920x1080 frame
const Ground: React.FC<{at?: number}> = ({at = 0}) => <Stroke d={`M60 ${GROUND} H1860`} at={at} len={30} color="#b4bdd6" w={6} />;

// ---------- 1. Hook: a person with a problem ----------
export const S1 = () => {
  const at = useAt();
  return (
    <Sketch>
      <Txt x={960} y={130} size={92} font={MARKER} at={at(0.02)}>
        Monday morning...
      </Txt>
      <Underline x1={600} x2={1320} y={160} at={at(0.08)} />
      <Ground at={at(0.05)} />
      <Door x={1500} y={GROUND} at={at(0.12)} glow={K.sun} label="BAKERY" />
      <Person x={1300} y={GROUND} s={1} at={at(0.2)} shirt={K.coral} hair="bun" hairColor="#2b1d18" mood="worried" pose="wave" />
      {[200, 420, 640, 860].map((x, i) => (
        <Person key={x} x={x} y={GROUND} s={0.85} at={at(0.25 + i * 0.08)} shirt={[K.mint, K.grape, K.sky, K.sun][i]} skin={[K.skin, K.skin2, K.skin3, K.skin][i]} hair={i % 2 ? 'long' : 'short'} mood="angry" walk={0.4} />
      ))}
      <Bubble x={980} y={470} w={330} h={80} at={at(0.6)} tail="right">
        One pair of hands!
      </Bubble>
    </Sketch>
  );
};

// ---------- 2. Who we are ----------
export const S2 = () => {
  const at = useAt();
  return (
    <Sketch>
      <Pop x={160} y={170} at={at(0.04)}>
        <Sun s={1} />
      </Pop>
      <Txt x={960} y={150} size={60} color="#7b8499" at={at(0.02)}>
        a quick hello
      </Txt>
      <Txt x={960} y={420} size={120} font={MARKER} color={K.navy} at={at(0.1)}>
        Sunrise Bakery Supplies
      </Txt>
      <Underline x1={380} x2={1540} y={460} at={at(0.2)} color={K.coral} />
      <Pop x={960} y={600} at={at(0.3)}>
        <path d={rr(-520, -50, 1040, 100, 50)} fill={K.sun} stroke={K.ink} strokeWidth={6} />
        <text y={16} textAnchor="middle" fontFamily={HAND} fontSize={46} fill={K.ink}>
          Fresh ingredients, on time, every morning.
        </text>
      </Pop>
      <Ground at={at(0.4)} />
      <Person x={700} y={GROUND} s={1} at={at(0.5)} shirt={K.coral} hair="bun" hairColor="#2b1d18" mood="happy" pose="wave" />
      <Person x={1220} y={GROUND} s={1} at={at(0.58)} shirt={K.mint} mood="happy" pose="wave" />
    </Sketch>
  );
};

// ---------- 3. The product: three steps ----------
export const S3 = () => {
  const at = useAt();
  const steps = ['Pick the order', 'We pack it fresh', 'Arrives early'];
  return (
    <Sketch>
      <Txt x={960} y={150} size={96} font={MARKER} color={K.navy} at={at(0.02)}>
        How it works
      </Txt>
      {steps.map((label, i) => (
        <React.Fragment key={label}>
          <Pop x={360 + i * 600} y={500} at={at(0.15 + i * 0.22)}>
            <path d={rr(-210, -170, 420, 340, 30)} fill="#fff" stroke={K.ink} strokeWidth={6} />
            <Pop x={0} y={-45} at={0}>
              <Shield s={1.0} fill={[K.sky, K.sun, K.mint][i]} />
            </Pop>
            <text y={140} textAnchor="middle" fontFamily={HAND} fontSize={46} fill={K.ink}>
              {label}
            </text>
          </Pop>
        </React.Fragment>
      ))}
      <Txt x={960} y={900} size={54} color={K.coral} at={at(0.85)}>
        simple. reliable. on time.
      </Txt>
    </Sketch>
  );
};

// ---------- 4. Close: call to action + contact ----------
export const S4 = () => {
  const at = useAt();
  return (
    <Sketch>
      <Ground at={at(0.04)} />
      <Person x={520} y={GROUND} s={1.1} at={at(0.1)} shirt={K.coral} hair="bun" hairColor="#2b1d18" mood="happy" pose="up" />
      {[1300, 1480, 1660].map((x, i) => (
        <Person key={x} x={x} y={GROUND} s={0.85} at={at(0.2 + i * 0.06)} shirt={[K.mint, K.sun, K.grape][i]} skin={[K.skin, K.skin2, K.skin3][i]} hair={i % 2 ? 'long' : 'short'} mood="happy" />
      ))}
      <Txt x={960} y={160} size={100} font={MARKER} color={K.navy} at={at(0.35)}>
        Time to smile.
      </Txt>
      <Pop x={960} y={400} at={at(0.55)}>
        <path d={rr(-520, -66, 1040, 132, 66)} fill={K.navy} stroke={K.ink} strokeWidth={6} />
        <text y={22} textAnchor="middle" fontFamily={MARKER} fontSize={66} fill="#fff">
          Say hello to us
        </text>
      </Pop>
      <Txt x={960} y={560} size={72} font={MARKER} color={K.ink} at={at(0.7)}>
        hello@example.com
      </Txt>
      <Underline x1={620} x2={1300} y={585} at={at(0.78)} color={K.coral} />
    </Sketch>
  );
};

export const SCENES = [S1, S2, S3, S4];
