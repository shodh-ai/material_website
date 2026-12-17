import { ScientificFigure, type FigureSpec } from "./scientific-figure";
import { StudioIllustration } from "./studio-figures";

export const vialSlug = "one-temperature-cannot-describe-a-freezing-vial";
export const vialAssets = `/blog/${vialSlug}`;
export const vialSections = [
  { id: "probe", title: "The probe sits where freezing finishes first" },
  { id: "layers", title: "Following the ice up the vial" },
  { id: "threshold", title: "When did the probe fall below −10 °C?" },
  { id: "tray", title: "How long should the tray stay cold?" },
  { id: "schedule", title: "Trying a different shelf schedule" },
  { id: "decision", title: "A fraction of a degree can change the decision" },
  { id: "second-probe", title: "A second probe in the next tray" },
  { id: "records", title: "Reading the temperature records" },
  { id: "timing", title: "What the timing comparison covers" },
  { id: "sources", title: "Sources" },
];

const temperatureErrors: FigureSpec = {
  title: "How closely did each model follow the probe?",
  subtitle: "Root mean square temperature error across the full calibration records. Shorter bars indicate a closer fit.",
  panels: [
    {
      kind: "bar", title: "Water · 558 points", max: 4.5,
      rows: [
        { label: "Single temperature", value: 4.29, display: "4.29 K", tone: 2 },
        { label: "Layered model", value: 1.89, display: "1.89 K", tone: 1 },
      ],
    },
    {
      kind: "bar", title: "5% mannitol · 574 points", max: 4.5,
      rows: [
        { label: "Single temperature", value: 2.85, display: "2.85 K", tone: 2 },
        { label: "Layered model", value: 2.13, display: "2.13 K", tone: 1 },
      ],
    },
  ],
};

export default function FreezingVial() {
  return (
    <>
      <p>Many protein medicines reach patients as freeze-dried solids. <sup><a href="#note-2">[2]</a> <a href="#note-3">[3]</a></sup> The first step in making them sounds simple. Leave the vials on a cold shelf until the liquid freezes. But how long should the tray stay there before drying can begin? <sup><a href="#note-4">[4]</a></sup></p>

      <StudioIllustration
        src={`${vialAssets}/vial-models.png`} width={2475} height={740}
        alt="The single-temperature model gives the whole fill one temperature. In the layered water simulation, the base looks frozen while liquid remains at the top for about 11 more minutes."
        caption="The cooled shelf draws heat out through the base. The model on the left (0D) gives the vial a single temperature. On the right (1D), each layer has its own temperature. The drawing is schematic."
      />

      <h2 id="probe">The probe sits where freezing finishes first</h2>
      <p>As water turns to ice, it releases heat. For a while, the temperature barely moves. Once the water around the probe has frozen, the reading starts to fall again. That drop is easy to spot on a graph. The harder question is what’s happening above the probe.</p>
      <p>A common shortcut in cycle design gives the entire vial one temperature. It makes the calculation fast, but it forces the top and bottom to finish freezing together.</p>
      <p>We wanted to know how much that shortcut changes the timing. Two published experiments gave us a way to check.</p>

      <h2 id="layers">Following the ice up the vial</h2>
      <p>We used published temperature records for two glass vials, each filled with 2 mL of liquid. One held water and the other a 5% mannitol solution. A probe near the base recorded the temperature as each vial cooled. <sup><a href="#note-1">[1]</a></sup></p>
      <p>We first assigned one temperature to the whole vial. Then we modelled the fill as thin layers, each with its own temperature and ice content. In this second model, ice can still form at the top after the bottom starts cooling again.</p>
      <StudioIllustration
        src={`${vialAssets}/probe-temperatures.png`} width={2475} height={1156}
        alt="Two-hour cooling curves for water and 5% mannitol. In both vials the single-temperature model stays near freezing longer than the measured probe. The layered model follows the drop more closely."
        caption="The navy line follows the probe. The orange line shows our implementation of the published single-temperature equations [1]. The teal line tracks the layered model and the dashed line follows the shelf."
      />

      <h2 id="threshold">When did the probe fall below −10 °C?</h2>
      <p>We chose a point we could read from both measured curves. For water, the single-temperature model reached it <strong>621 seconds late</strong>. The layered model missed it by <strong>61 seconds</strong>.</p>
      <div role="region" aria-label="Probe crossing times and model delays" tabIndex={0}>
        <table style={{ minWidth: 0 }}>
          <caption>The curves tell us when the base cooled. The time the top finished freezing is a model estimate.</caption>
          <thead>
            <tr><th scope="col">Probe crossing</th><th scope="col">Water</th><th scope="col">5% mannitol</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Measured time</th><td>2,909 s</td><td>1,839 s</td></tr>
            <tr><th scope="row">Single temperature</th><td>621 s late</td><td>257 s late</td></tr>
            <tr><th scope="row">Layered model</th><td>61 s late</td><td>65 s late</td></tr>
          </tbody>
        </table>
      </div>

      <h2 id="tray">How long should the tray stay cold?</h2>
      <p>In the simulation, the gap between the base and the top was <strong>11 minutes for water</strong> and <strong>8 minutes for mannitol</strong>. That gap gives engineers a reason to check a second height before deciding how much time to allow.</p>
      <p>Across the full probe records, the temperature error fell from 4.29 to 1.89 K for water and from 2.85 to 2.13 K for mannitol.</p>
      <ScientificFigure spec={temperatureErrors} caption="The reductions of 56% for water and 25% for mannitol describe the curves we used for calibration." />

      <h2 id="schedule">Trying a different shelf schedule</h2>
      <p>A detailed simulation takes seconds for one vial. To compare many candidate cycles, we trained <a href="/research/lucan-10b-physics">LUCAN</a>, a neural network, on 8,000 simulations of freezing and primary drying. It estimates the temperature at each height throughout a run.</p>
      <div role="region" aria-label="Median simulator and LUCAN times" tabIndex={0}>
        <table style={{ minWidth: 0 }}>
          <thead>
            <tr><th scope="col">Median time per run</th><th scope="col">Freezing (96 runs)</th><th scope="col">Primary drying (36 runs)</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Layered simulator on CPU</th><td>3.35 s</td><td>2.95 s</td></tr>
            <tr><th scope="row">LUCAN on GPU</th><td>30 ms</td><td>2.6 ms</td></tr>
          </tbody>
        </table>
      </div>
      <p>In 132 held-out simulations, LUCAN reproduced the base temperature with an average error of 0.19 K and the end of primary drying with an error of 54 seconds. The two systems used different hardware.</p>

      <h2 id="decision">A fraction of a degree can change the decision</h2>
      <p>During primary drying, ice leaves the product as vapour. If the product gets too warm, its structure can collapse. In a separate sucrose example, we set a limit of −36.5 °C. Two models of the same edge vial peaked at −36.24 °C and −36.55 °C. Only the second stayed below the limit.</p>

      <h2 id="second-probe">A second probe in the next tray</h2>
      <p>We’ve scheduled a 24-vial test with probes near the base and halfway up each instrumented vial. We’ll record predictions before loading the tray and publish how closely they match the readings.</p>

      <h2 id="records">Reading the temperature records</h2>
      <p>We digitised the published curves in Figure 5 of LyoPRONTO <sup><a href="#note-1">[1]</a></sup> to about 0.18 K and 24 seconds. The paper gives freezing times of 1,296 seconds for water and 576 seconds for mannitol. The single-temperature calculation stayed near freezing for about 2,300 and 1,050 seconds, respectively. For water, the late finish accounted for 88% of that model’s error.</p>
      <p>We fitted heat transfer to the cooling period before ice formed for each liquid. The single-temperature model required 41 W/m²K for water and 93 W/m²K for mannitol. A second implementation of the published equations agreed within 0.01 K. The original probe calibration was unavailable. A common offset left a late bias of about +1.2 K across the models.</p>
      <p>The layered model represented a probe reading as 20% bottom temperature and 80% fill average. We chose that weighting on water and kept it for mannitol. Both models used −1.47 °C for water. For mannitol, the single-temperature model used −3.21 °C and the layered model used −1.98 °C with 95% of the water freezable.</p>
      <p>Root mean square error gives larger misses extra weight. We used 558 points for water and 574 for mannitol. Without fitting to the mannitol curve, the errors were 5.84 K and 5.61 K, respectively. Giving the single-temperature model the layered model’s freezing temperature yielded 2.87 K.</p>

      <h2 id="timing">What the timing comparison covers</h2>
      <p>We trained the 118-million-parameter model three times with different random starting points (0.194 ± 0.008 K and 54 ± 7 s). We held out whole physical cases. An earlier model had used the same test set for evaluation. The 95th percentile times for freezing and drying were 31 and 2.7 ms on an NVIDIA H100, and 4.6 and 6.8 s on an Intel Xeon. Batching reduced simulator freezing time to 0.37 s per vial. Timing excludes a one-time 3.5 s model load.</p>
      <p>For the sucrose example, we ran the same schedule through LyoPRONTO’s quasi-steady model and a time-dependent reference model. The limit was 1.5 K below the collapse temperature.</p>

      <h2 id="sources">Sources</h2>
      <ol>
        <li id="note-1">Shivkumar et al. (2019). <a href="https://doi.org/10.1208/s12249-019-1532-7">LyoPRONTO</a>. <em>AAPS PharmSciTech</em> 20, 328. Figure 5.</li>
        <li id="note-2">Chen et al. (2021). <a href="https://doi.org/10.1016/j.addr.2021.02.016">Pharmaceutical protein solids</a>. <em>Advanced Drug Delivery Reviews</em> 172, 211–233.</li>
        <li id="note-3">Sacha. <a href="https://www.outsourcedpharma.com/doc/challenges-and-solutions-in-lyophilization-development-for-antibody-drug-conjugates-adcs-0001">Challenges and Solutions in Lyophilization Development for Antibody-Drug Conjugates (ADCs)</a>. Simtra BioPharma Solutions.</li>
        <li id="note-4">Tchessalov et al. (2023). <a href="https://doi.org/10.1007/s11095-023-03607-9">Practical Advice on Scientific Design of Freeze-Drying Process</a>. <em>Pharmaceutical Research</em> 40, 2433–2455.</li>
      </ol>
    </>
  );
}
