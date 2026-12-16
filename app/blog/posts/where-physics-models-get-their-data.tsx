import HeatProfiles from "./heat-profiles";
import { ScientificFigure, type FigureSpec } from "./scientific-figure";
import { StudioIllustration, StudioStats } from "./studio-figures";
import { columnSlug } from "./what-the-chromatogram-leaves-out";
import { haloSlug } from "./glp-1-protective-halo";

export const physicsDataSlug = "where-physics-models-get-their-data";
export const physicsDataAssets = `/blog/${physicsDataSlug}`;
export const physicsDataSections = [
  { id: "next-to-the-thermometer", title: "The answer is next to the thermometer" },
  { id: "anywhere", title: "A thermometer anywhere in the bar" },
  { id: "movie", title: "A movie of the measurements we wish we had" },
  { id: "storage", title: "How much of a movie do we need to keep?" },
  { id: "detail", title: "Keeping the detail that changes the answer" },
  { id: "real-thermometer", title: "Back to the real thermometer" },
];

const collection: FigureSpec = {
  title: "Inside the first 200,000 simulations",
  panels: [{
    kind: "bar", title: "Simulated movies by process",
    rows: [
      { label: "Peptide purification", value: 70000, display: "70,000", tone: 1 },
      { label: "Antibody purification", value: 50000, display: "50,000", tone: 1 },
      { label: "Filtration", value: 50000, display: "50,000" },
      { label: "Tablet dissolution", value: 30000, display: "30,000" },
    ],
  }],
};

export default function PhysicsData() {
  return (
    <>
      <p>Imagine two identical metal bars, each with a thermometer at its centre. We’ve been heating the ends of the first bar and cooling the ends of the second. When both centres reach 40 °C, we disconnect the heaters and coolers.</p>
      <StudioIllustration
        src={`${physicsDataAssets}/heat-flow.png`} width={1668} height={566}
        alt="Bar A reads 60, 50, 40, 50 and 60 °C, with heat flowing inward. Bar B reads 20, 30, 40, 30 and 20 °C, with heat flowing outward."
        caption="Temperatures at five points along two imaginary bars. Arrows show which way heat flows."
      />

      <h2 id="next-to-the-thermometer">The answer is next to the thermometer</h2>
      <p>In the first bar, the metal on either side of the thermometer is warmer, so heat flows towards the centre. In the second, the surrounding metal is cooler, so heat flows away.</p>
      <p>A training dataset that kept only the centre reading at that instant would give a model the same input twice, with opposite answers. Even a million more readings like that would leave it guessing which bar it had.</p>

      <h2 id="anywhere">A thermometer anywhere in the bar</h2>
      <p>A lab can record a few temperatures. To train <a href="/research/lucan-10b-physics">LUCAN, our physics foundation model</a>, we also want to know what happens between the probes. We use simulations to fill in that picture.</p>
      <p>We describe the metal, the starting temperatures and the way heat can enter or leave. A computer program called a solver uses the laws of heat transfer to calculate how the temperature changes from one point to the next.</p>
      <HeatProfiles />

      <h2 id="movie">A movie of the measurements we wish we had</h2>
      <p>Save each moment as a frame and the calculation becomes a movie. We can move a virtual probe or follow a hot spot as it fades. By training on many such movies, LUCAN learns to predict how a system changes from its starting conditions.</p>
      <p>The same idea works <a href={`/engineering/${columnSlug}`}>inside a purification column</a>. A detector measures what comes out. A simulation also estimates what remains deep inside the tiny beads. Saving all those frames soon becomes a storage problem.</p>

      <h2 id="storage">How much of a movie do we need to keep?</h2>
      <p>At Shodh, we built a collection of <strong>200,000 simulated movies</strong>. Some follow proteins through a column. Others track where a filter clogs or <a href={`/engineering/${haloSlug}`}>how the fluid around a tablet changes as it dissolves</a>.</p>
      <ScientificFigure spec={collection} caption="The collection includes 120,000 chromatography movies and 80,000 filter and tablet movies." />

      <h2 id="detail">Keeping the detail that changes the answer</h2>
      <p>For antibody purification, an encoder turns each movie into a compact set of numbers called a token. A decoder rebuilds the movie. Before saving the token, we check how closely it reproduces concentrations inside the column and at the exit.</p>
      <StudioStats items={[["Full fields", "267.68 GB"], ["Saved tokens", "737.2 MB"], ["Compression", "363×"]]} />
      <p>These storage figures cover the <strong>50,000 antibody purification movies</strong>. We compared the full fields at 32-bit precision with their saved tokens. We excluded the shared decoder and supporting files.</p>
      <p>Think back to the bars. Compression could erase a small hot spot while preserving the average temperature. Would we still know which centre will warm up?</p>

      <h2 id="real-thermometer">Back to the real thermometer</h2>
      <p>One reading of 40 °C still leaves us guessing. Give the model a short history or a second probe, then ask it to predict the next reading. Keep that measurement hidden until the prediction is on record.</p>
    </>
  );
}
