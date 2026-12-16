import { ScientificFigure, type FigureSpec } from "./scientific-figure";
import { StudioIllustration, StudioStats } from "./studio-figures";

export const columnSlug = "what-the-chromatogram-leaves-out";
export const columnAssets = `/blog/${columnSlug}`;
export const columnSections = [
  { id: "two-proteins", title: "Two proteins arrive together" },
  { id: "single-bead", title: "Inside a single bead" },
  { id: "movies", title: "120,000 movies of a separation in progress" },
  { id: "scale-up", title: "Scaling the column from 1 mL to 50 mL" },
  { id: "first-example", title: "The first example did most of the work" },
  { id: "matching", title: "Why the match matters" },
  { id: "collection", title: "Would the team stop collecting sooner?" },
  { id: "next-batch", title: "Can two small runs predict your next batch?" },
  { id: "sources", title: "Sources" },
];

const matchedRuns: FigureSpec = {
  title: "How far was the prediction from the simulated result?",
  subtitle: "Average absolute error in percentage points across 100 antibody families. Shorter bars are better.",
  panels: [
    {
      kind: "bar", title: "Product purity", max: 0.1080,
      rows: [
        { label: "No runs", value: 0.1080, display: "0.1080", tone: 3 },
        { label: "One run", value: 0.0921, display: "0.0921", tone: 1 },
        { label: "Two runs", value: 0.0889, display: "0.0889", tone: 1 },
      ],
    },
    {
      kind: "bar", title: "Aggregate removal", max: 0.3404,
      rows: [
        { label: "No runs", value: 0.3404, display: "0.3404", tone: 3 },
        { label: "One run", value: 0.3112, display: "0.3112" },
        { label: "Two runs", value: 0.2933, display: "0.2933" },
      ],
    },
  ],
};

const differentFamily: FigureSpec = {
  title: "What happens with a different antibody family?",
  subtitle: "Average purity prediction error in percentage points across 200 simulated cases.",
  panels: [{
    kind: "bar", title: "Earlier comparison", max: 0.366,
    rows: [
      { label: "No example", value: 0.141, display: "0.141", tone: 1 },
      { label: "Different family", value: 0.366, display: "0.366", tone: 2 },
    ],
  }],
};

export default function InsideTheColumn() {
  return (
    <>
      <p>When a team purifies an antibody, it has to decide when to stop collecting liquid from the column. Two proteins can leave at the same time even if one spent much longer stuck to a surface inside. We built simulations that let us follow both journeys. In a test across 100 simulated antibody families, two small runs helped the model predict the purity of a larger batch.</p>

      <StudioIllustration
        src={`${columnAssets}/column.png`} width={2317} height={775}
        alt="A column packed with beads and a magnified view of proteins in the branching pores of one bead."
        caption="Liquid flows between beads. Proteins can enter tiny pores in each bead and attach to surfaces inside."
      />

      <h2 id="two-proteins">Two proteins arrive together</h2>
      <p>Imagine a protein that takes a long time to enter a pore. A second protein gets in quickly but stays attached to the surface for longer. One delay balances the other. Both proteins emerge at the same moment.</p>
      <p>Now suppose one is an antibody a manufacturer wants to keep. The other is a clump of antibodies called an aggregate. Stop collecting too soon and valuable product goes to waste. Keep going too long and more aggregates enter the batch.</p>
      <p>A detector at the exit records a curve called a chromatogram. Scientists collect the liquid in small portions and test each one. That tells them what came out. What held each protein up along the way?</p>

      <h2 id="single-bead">Inside a single bead</h2>
      <p>A change in flow can affect a protein travelling through a pore differently from one that spends much of its time attached to a surface. Two explanations that fit the same small run could lead to different predictions for the next one.</p>
      <p>We built simulations that follow proteins through the column and into the beads. Each frame records where the proteins are, how much remains in the liquid and how much is bound to the bead.</p>
      <StudioIllustration
        src={`${columnAssets}/outlet-and-pores.png`} width={2317} height={850}
        alt="Outlet curves for the main protein and aggregates beside concentration maps from the bead rim to the core, along the length of the column."
        caption="At 137 seconds the scaled outlet curves nearly overlap. Inside the beads, both proteins concentrate near the core. Each curve and map uses its own scale, so the shapes alone cannot tell us the purity."
      />

      <h2 id="movies">120,000 movies of a separation in progress</h2>
      <p>We generated <strong>50,000 antibody purification movies</strong> and <strong>70,000 peptide purification movies</strong>. Each one follows a separation over time, along the column and from the rim of a bead to its core.</p>
      <p>We used the 50,000 antibody movies to train a model for purification. Could two small runs help it predict how a new antibody would behave at a larger scale?</p>

      <h2 id="scale-up">Scaling the column from 1 mL to 50 mL</h2>
      <p>We tested 100 simulated antibody families. For each antibody and bead combination, we simulated two 1 mL runs with different salt profiles and one 50 mL run. We kept the time the liquid spent in the column constant.</p>
      <p>We kept the model fixed and asked it to predict the larger run three times. First it worked without an example. Then it saw one small run, and finally both.</p>
      <ScientificFigure spec={matchedRuns} caption="A purity prediction of 99.1% against a simulated result of 99.0% misses by 0.1 percentage point. The bars show the average size of the misses. Each panel uses its own scale." />

      <h2 id="first-example">The first example did most of the work</h2>
      <p>The first run accounted for about 83% of the improvement in purity prediction. With both runs, the average error fell from 0.1080 to 0.0889 percentage points.</p>
      <StudioStats items={[["Lower purity error", "17.7%"], ["Lower aggregate removal error", "13.9%"], ["Families tested", "100"]]} />
      <p>The value of a second run depends on what the team wants to predict. It delivered 38% of the gain for aggregate removal, compared with 17% for purity.</p>

      <h2 id="matching">Why the match matters</h2>
      <p>In an earlier test of 200 simulated cases, we tried borrowing a run from a different antibody family that looked similar. The average purity error more than doubled.</p>
      <ScientificFigure spec={differentFamily} caption="This earlier test used a different set of cases. Its starting error differs from the one in the 100-family study." />
      <p>Shodh Studio now uses examples from the same antibody and bead family. When a match is unavailable, the model predicts from its training alone.</p>

      <h2 id="collection">Would the team stop collecting sooner?</h2>
      <p>In the 100-family study, the two matched runs reduced average purity error by 0.0192 percentage points. That is the 17.7% improvement expressed in the units on a purity report. We calculated both figures before rounding the chart values.</p>
      <p>For a batch comfortably above its purity requirement, the decision might stay the same. Near the limit, even a small difference could change which portions a team keeps. That is the decision we want to test on physical equipment.</p>
      <p>We have also checked timing against published measurements of five antibody variants. A simpler model had a root mean square error of 0.68 minutes, compared with 9.66 minutes using each variant’s average time. The scale-up purity results above come from simulations.</p>

      <h2 id="next-batch">Can two small runs predict your next batch?</h2>
      <p>Bring two runs of the same antibody to Shodh Studio. We’ll agree on a purity target, record our prediction and compare the collection decision with the larger run.</p>

      <h2 id="sources">Sources</h2>
      <p><a href="https://doi.org/10.3929/ethz-a-010866618">Steinebach · Antibody variants</a></p>
    </>
  );
}
