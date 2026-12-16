import { FigureFrame } from "./scientific-figure";
import { StudioIllustration, StudioStats } from "./studio-figures";
import styles from "./studio-figures.module.css";

export const haloSlug = "glp-1-protective-halo";
export const haloAssets = `/blog/${haloSlug}`;
export const haloSections = [
  { id: "stomach", title: "A peptide enters the stomach" },
  { id: "moving-surface", title: "A moving surface changes the measurement" },
  { id: "one-hour", title: "An hour in, the two tablets look different" },
  { id: "water-volume", title: "Why the larger drink mattered" },
  { id: "mixing", title: "A change in mixing closed much of the gap" },
  { id: "last-sliver", title: "The last sliver of the tablet" },
  { id: "measurements", title: "Two measurements worth taking together" },
  { id: "next-tablet", title: "Which tablet would you test next?" },
  { id: "sources", title: "Sources" },
];

const erosion = [
  { volume: 50, mean: 85, low: 62, high: 118, estimate: 84.74 },
  { volume: 240, mean: 57, low: 41, high: 77, estimate: 68.16 },
];

function ErosionTimes() {
  const percent = (minutes: number) => `${minutes / 120 * 100}%`;
  return (
    <FigureFrame
      title="Time until the tablet wore away"
      subtitle="Minutes from dosing. The green line spans the 95% confidence interval for the study mean."
      caption="Bækdal and colleagues reported mean erosion times of 85 and 57 minutes. We estimated the model times from the thickness curves above."
    >
      {erosion.map(({ volume, mean, low, high, estimate }) => (
        <div key={volume} className={styles.interval}>
          <p>
            <b>{volume} mL</b>
            <strong>● Study mean {mean} min ({low}–{high})</strong>
            <span>■ Model {estimate} min</span>
          </p>
          <div className={styles.scale} aria-hidden="true">
            <div className={styles.range} style={{ left: percent(low), width: percent(high - low) }} />
            <div className={styles.mean} style={{ left: percent(mean) }} />
            <div className={styles.estimate} style={{ left: percent(estimate) }} />
          </div>
        </div>
      ))}
      <div className={styles.ticks} aria-hidden="true">
        {[0, 20, 40, 60, 80, 100, 120].map((tick) => <span key={tick}>{tick}</span>)}
      </div>
    </FigureFrame>
  );
}

export default function ProtectiveHalo() {
  return (
    <>
      <p>A tablet can change the fluid around it as it dissolves. For semaglutide, that small change can help protect the medicine from an enzyme in the stomach. We built a model in Shodh Studio to follow the tablet as it shrank. The model came within 0.26 minutes of one study average, but missed the other by more than eleven minutes.</p>

      <StudioIllustration
        src={`${haloAssets}/halo.png`} width={2317} height={775}
        alt="A tablet releases semaglutide and SNAC into a thin layer of less acidic fluid surrounded by acidic stomach fluid."
        caption="The halo is a thin layer of less acidic fluid around the tablet. Illustration based on the work of Buckley and colleagues."
      />

      <h2 id="stomach">A peptide enters the stomach</h2>
      <p>Semaglutide is a peptide, a short chain of amino acids. A stomach enzyme called pepsin can cut that chain apart. How does a tablet give the medicine a chance to survive as it dissolves?</p>
      <p>Part of the answer is a second ingredient called SNAC. As the tablet wears away, it releases SNAC alongside semaglutide. SNAC makes the fluid near the tablet less acidic. That can slow pepsin down just where the medicine emerges.</p>
      <p>This protective halo keeps changing. The tablet supplies fresh SNAC while the surrounding liquid carries it away. To follow that balance, we had to track a surface that was shrinking all the time.</p>

      <h2 id="moving-surface">A moving surface changes the measurement</h2>
      <p>Imagine placing a tiny probe next to the tablet. A few minutes later, the probe is still in the same place, but the tablet has grown thinner. The probe may now be sampling fluid well outside the halo.</p>
      <p>In Shodh Studio, we built a digital twin, a computer model that follows the shrinking tablet. At each moment, it tracks what the tablet releases, estimates how quickly liquid mixes at its surface and calculates how the local acidity changes.</p>
      <StudioIllustration
        src={`${haloAssets}/thickness.png`} width={2317} height={850}
        alt="In the simulation the tablet loses 95% of its thickness at 80.50 minutes with 50 mL of water and at 64.75 minutes with 240 mL."
        caption="Each dot marks the moment the simulated tablet has lost 95% of its starting thickness."
      />

      <h2 id="one-hour">An hour in, the two tablets look different</h2>
      <p>We let the mixing rate vary with the volume of water. After an hour, the model estimated that <strong>15% of the original thickness remained with 50 mL</strong> of water, compared with <strong>7% with 240 mL</strong>.</p>
      <p>That makes the one-hour mark a useful time for a lab measurement. But the published human study tracked a different milestone. Researchers used imaging to see when the tablet disappeared completely.</p>

      <h2 id="water-volume">Why the larger drink mattered</h2>
      <p>With 50 mL of water, our model estimated 84.74 minutes to complete erosion. The study mean was 85 minutes. The larger drink gave us a tougher test of how well the model captured the effect of water volume.</p>
      <ErosionTimes />

      <h2 id="mixing">A change in mixing closed much of the gap</h2>
      <p>At 240 mL, the earlier model put complete erosion at 87.63 minutes. Our updated model, which accounts for how water volume affects mixing, brought that estimate down to 68.16 minutes. The error fell from 30.63 to 11.16 minutes, a <strong>64% reduction</strong> in this comparison.</p>
      <StudioStats items={[["Gap in study means", "28 min"], ["Gap in model estimates", "16.6 min"], ["Remaining difference", "11.4 min"]]} />
      <p>The model reproduced about 59% of the observed gap. The study’s estimate was uncertain. Its 95% confidence interval for the ratio of erosion times ran from 0.96 to 2.37, a range that includes equal times.</p>

      <h2 id="last-sliver">The last sliver of the tablet</h2>
      <p>At 50 mL, our simulation reached 95% thickness loss at 80.50 minutes. We used the average thinning rate to estimate the time needed for the last 5% to disappear.</p>
      <StudioStats items={[["To reach 95% loss", "80.50 min"], ["Estimated time left", "+4.24 min"], ["Estimated finish", "84.74 min"]]} />
      <p>That last step added more than four minutes. A small change in the estimate could easily outweigh the quarter-minute difference between our prediction and the reported mean.</p>
      <p>At 240 mL, the model had already taken 64.75 minutes to reach 95% loss. Even if the last sliver had vanished instantly, the estimate would still have been later than the 57-minute study mean.</p>

      <h2 id="measurements">Two measurements worth taking together</h2>
      <p>For a formulation team, the useful next step is to measure thickness and acidity near the surface at the same time. Thickness tells us how fast the tablet wears away. Acidity tells us whether the halo persists as the surface retreats.</p>
      <p>We fitted the model to eight laboratory measurements at pH 6.8. We knew the published human results and kept them out of the fit. This comparison tests erosion timing. Measuring how much medicine reaches the bloodstream requires a separate study.</p>

      <h2 id="next-tablet">Which tablet would you test next?</h2>
      <p>Bring two tablet studies to Shodh Studio. Together we can choose a third condition and record the predicted thickness curve and erosion time before the measurements arrive.</p>

      <h2 id="sources">Sources</h2>
      <ul>
        <li><a href="https://doi.org/10.1002/cpdd.938">Bækdal et al. · Human erosion</a></li>
        <li><a href="https://doi.org/10.1126/scitranslmed.aar7047">Buckley et al. · Local pH</a></li>
        <li><a href="https://patents.google.com/patent/US12594326B2/en">Release data · Table 5</a></li>
      </ul>
    </>
  );
}
