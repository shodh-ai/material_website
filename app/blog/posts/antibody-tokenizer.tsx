import Image from "next/image";
import { ScientificFigure, type FigureSpec } from "./scientific-figure";

export const antibodySlug = "antibody-tokenizer-rotation-invariance";
export const antibodyAssets = `/blog/${antibodySlug}`;

export const antibodySections = [
  { id: "why-orientation-matters", title: "Why orientation should not matter" },
  { id: "finding-the-cause", title: "Finding the cause" },
  { id: "sequence-anchored-frame", title: "The fix: anchor the frame to the sequence" },
  { id: "different-structures", title: "What happens when the shape changes?" },
  { id: "comparing-the-fixes", title: "Comparing the fixes" },
  { id: "chain-label-guard", title: "A guard for swapped chain labels" },
  { id: "why-it-went-unnoticed", title: "Why it went unnoticed" },
  { id: "results", title: "Results" },
  { id: "what-made-it-work", title: "What made it work" },
  { id: "how-we-measured", title: "How we measured" },
  { id: "references", title: "References" },
];

const rotationStability: FigureSpec = {
  title: "Rotation stability by preprocessing choice",
  subtitle: "976 held-out antibodies · median of per-structure means over 10 rotations",
  panels: [
    {
      kind: "bar",
      title: "Learned-feature cosine to the unrotated encoding",
      max: 1,
      rows: [
        { label: "Original preprocessing", value: 0.177, display: "0.177", tone: 3 },
        { label: "Smaller box (1.25× span)", value: 0.100, display: "0.100", tone: 3 },
        { label: "Box centred on the centroid", value: 0.272, display: "0.272", tone: 3 },
        { label: "Cube box", value: 0.352, display: "0.352", tone: 3 },
        { label: "Larger box (2.0× span)", value: 0.372, display: "0.372", tone: 3 },
        { label: "Box rotated with the input", value: 0.905, display: "0.905", tone: 2 },
        { label: "PCA frame", value: 1, display: "1.000", tone: 1 },
        { label: "Sequence-anchored frame", value: 1, display: "1.000", tone: 1 },
      ],
      note: "Rotating the box with the input breaks decoding. Both canonical frames were invariant to the bit.",
    },
  ],
};

export default function AntibodyTokenizer() {
  return (
    <>
      <p>Turn a 3D model of an antibody and its shape stays the same. Yet when we asked our system to find that same antibody from another angle, it ranked the right match first just 50 times in 6,000 tries. We lined up each structure using landmarks shared across antibodies and ran the same model again, without retraining it. This time it found the right match first in all 6,000 cases.</p>

      <p><a href={`${antibodyAssets}/antibody-tokenizer-pose-dependence.pdf`}>Read the full paper (PDF)</a> · <a href="/research/antibody-pose-canonicalization">Research page and LaTeX package</a></p>

      <ul>
        <li><strong>9,760/9,760</strong> rotations with identical stored tokens, up from 0/9,760 before the fix.</li>
        <li><strong>99.98%</strong> of the rotation change traced to the Fourier features of box coordinates.</li>
        <li><strong>0.531</strong> CDR-H3 retrieval mAP in random poses, up from 0.165 and close to 0.539 in the stored pose.</li>
        <li><strong>976/976</strong> chain-label swaps rejected, with 0 of 6,976 correctly labelled predictions rejected.</li>
      </ul>

      <h2 id="why-orientation-matters">Why orientation should not matter</h2>

      <p>Our antibody Fv tokenizer turns each Cα bead into one 192-value bfloat16 token: 32 values carrying coordinates and other information about the input, and 160 learned features written by a 3.9-million-parameter message-passing encoder. Downstream models read the learned features, so they should describe the antibody, not the coordinate frame the structure happened to be saved in.</p>

      <p>We moved each of 976 held-out antibodies by eight random rotations, two near-180° rotations and four translations. The tokenizer passed every translation (learned features bit-identical in 3,904 of 3,904) and failed every rotation: none of the 9,760 rotated copies kept its learned features.</p>

      <h2 id="finding-the-cause">Finding the cause</h2>

      <p>The encoder sees bead pairs only through their distances, which rotation does not change, so the dependence had to enter through the per-bead inputs. The original preprocessing fits a box to the structure along the x, y and z axes and gives the encoder Fourier features of each bead&apos;s fractional position in that box. Rotate the antibody and the box changes shape, so those fractional coordinates change although the molecule has not. An exact Shapley attribution over the four input blocks that can carry pose put <strong>99.98%</strong> of the change on the Fourier features; pair distances contributed about 7 × 10<sup>−15</sup>.</p>

      <p>Re-centring, re-scaling or re-shaping the box changed the size of the effect but never removed it. Only putting the structure into a canonical frame first did.</p>

      <ScientificFigure spec={rotationStability} caption="Figure 1. Changing the box alone never made the tokenizer rotation-invariant; the best frame-free variant reached 0.372. Both canonical frames kept the learned features bit-identical; the sequence-anchored frame is the fix we evaluated in full." />

      <h2 id="sequence-anchored-frame">The fix: anchor the frame to the sequence</h2>

      <p>The fix numbers both chains with IMGT, fits the Cα atoms at the conserved framework positions of VH and VL jointly to a fixed reference, and applies that rigid transform before the unchanged preprocessing and encoder. The transform is kept as a float64 sidecar, so we can map decoded coordinates back to the input frame. No weights change.</p>

      <figure>
        <Image
          src={`${antibodyAssets}/sequence-anchored-frame.png`}
          alt="An antibody in any pose passes a heavy- and light-chain label guard, is fitted to a fixed reference using VH and VL framework anchors, then runs through the frozen encoder. A float64 sidecar returns decoded coordinates to the input frame."
          width={1465}
          height={522}
          sizes="(max-width: 760px) 88vw, 54vw"
        />
        <figcaption>Figure 2. The guard checks the heavy and light chain labels; the fit puts every pose of an antibody into the same frame before the unchanged tokenizer runs.</figcaption>
      </figure>

      <p>The sequence-anchored frame passed all four checks on the 976 antibodies.</p>
      <ul>
        <li>Stored tokens were bit-identical under all 9,760 rotations.</li>
        <li>Coordinates decoded from the coordinate values followed each rigid motion to within a median 1.4 × 10<sup>−14</sup> Å.</li>
        <li>The median decoding error was 0.0119 Å, or 0.999 times the original error.</li>
        <li>The tokens kept 99.6% of the original response to a simulated 10° CDR-H3 loop movement.</li>
      </ul>

      <h2 id="different-structures">What happens when the shape changes?</h2>

      <p>Two views of one structure should give the same tokens. Two measurements of the same antibody can differ slightly in shape, and we want the tokens to record that difference. The risk is that those small changes also move the landmarks we use for alignment, making the structures look further apart than they are.</p>

      <p>We measured the difference between each pair twice. First we let each structure find its own frame. Then we placed the second structure in the first structure&apos;s frame and measured again. Dividing the first difference by the second gives a ratio the paper calls <em>frame excess</em>. A ratio of 1 means that fitting the frames independently added no extra difference.</p>

      <div role="region" aria-label="Frame excess across pairs of structures" tabIndex={0}>
        <table aria-describedby="frame-excess-notes" style={{ minWidth: 0, overflowWrap: "normal" }}>
          <thead><tr><th scope="col">Structure pairs</th><th scope="col">Median ratio</th><th scope="col">95th percentile</th></tr></thead>
          <tbody>
            <tr><th scope="row">Experimental<br /><small>1,630 pairs</small></th><td>1.000</td><td>1.008</td></tr>
            <tr><th scope="row">Predicted<br /><small>976 pairs</small></th><td>1.000</td><td>1.004</td></tr>
          </tbody>
        </table>
      </div>
      <p id="frame-excess-notes"><small>Table 4 of the paper reports these ratios. Each predicted pair consists of the rank-0 and rank-3 models for one held-out antibody.</small></p>

      <p>The median was 1.000 in both groups. That still leaves room for individual pairs to differ. To check that our test could detect a misalignment, we deliberately shifted the frame by 1°. The median rose to 1.26 for experimental pairs and 1.102 for predicted pairs, just above the preset threshold of 1.10.</p>

      <p>We also compared three methods against a common reference that aligns all Cα positions. In that comparison, sequence anchoring added 0.3–0.9% to the token difference, frame averaging added 35–62%, and alignment along principal axes added 38–72%.</p>

      <h2 id="comparing-the-fixes">Comparing the fixes</h2>

      <p>We tested two standard alternatives alongside the sequence-anchored frame: averaging the encoder over principal-axis frames (frame averaging), and replacing it with hand-built invariant features. All three are rotation-stable. They differ in what the tokens still carry.</p>

      <div role="region" aria-label="Comparison of rotation-stability fixes" tabIndex={0}>
        <table aria-describedby="antibody-comparison-notes" style={{ minWidth: "36rem" }}>
          <thead><tr><th scope="col">Approach</th><th scope="col">Rotation-stable</th><th scope="col">H3 response</th><th scope="col">H3 mAP</th><th scope="col">VH–VL ρ</th></tr></thead>
          <tbody>
            <tr><th scope="row">Original tokenizer, stored pose</th><td>Reference</td><td>1.000</td><td>0.539<br /><small>[0.529, 0.548]</small></td><td>0.758<br /><small>[0.744, 0.771]</small></td></tr>
            <tr><th scope="row">Original tokenizer, random pose</th><td>0/976</td><td>–</td><td>0.165<br /><small>[0.158, 0.172]</small></td><td>0.421<br /><small>[0.398, 0.444]</small></td></tr>
            <tr><th scope="row">Frame averaging</th><td>976/976</td><td>0.661</td><td>0.371<br /><small>[0.362, 0.380]</small></td><td>0.715<br /><small>[0.701, 0.730]</small></td></tr>
            <tr><th scope="row">Invariant features</th><td>976/976</td><td>0.065</td><td>0.644<br /><small>[0.635, 0.653]</small></td><td>0.466<br /><small>[0.443, 0.487]</small></td></tr>
            <tr><th scope="row">Cα loop-angle baseline</th><td>by design</td><td>–</td><td>0.634<br /><small>[0.625, 0.644]</small></td><td>–</td></tr>
            <tr><th scope="row">Sequence-anchored frame</th><td>976/976</td><td>0.996</td><td>0.531<br /><small>[0.522, 0.541]</small></td><td>0.781<br /><small>[0.769, 0.793]</small></td></tr>
          </tbody>
        </table>
      </div>
      <p id="antibody-comparison-notes"><small>Rotation-stable counts antibodies whose learned features stayed above cosine 0.9999 in every pose. H3 response measures response to a CDR-H3 loop movement, relative to the original tokenizer in the stored pose. H3 mAP (CDR-H3 retrieval at 1 Å) and VH–VL ρ (orientation probe) use 6,000 new antibodies, each in a random pose. Brackets indicate 95% bootstrap intervals over CDR-H3 sequence clusters. Invariant features enter the VH–VL probe as 16 values, against 160 for the learned features.</small></p>

      <p>At the strict 1 Å cutoff, invariant features and the loop-angle baseline retrieved similar loops more accurately than the aligned tokens (0.644 and 0.634 versus 0.531). At 1.5 Å the order reversed (0.676 for aligned tokens versus 0.628 and 0.616). The choice depends on the task. We also needed to decode coordinates, detect loop movements and preserve the relative orientation of the two domains. On orientation, the aligned tokens reached 0.781, compared with 0.466 for invariant features.</p>

      <h2 id="chain-label-guard">A guard for swapped chain labels</h2>

      <p>Anchoring on the sequence brought one new failure mode. VH and VL frameworks share a fold, so when we swapped the heavy and light labels, the unguarded fit still accepted all 976 structures. We added a guard that accepts an input only if the chain labelled heavy scores as heavy against human and mouse germline profiles, the chain labelled light scores as light, and the framework fits better with the labels as given than swapped. It rejected all 976 swaps in every pose and accepted all 6,976 correctly labelled predicted structures. Every stored token array we re-encoded through it came out byte-identical: 31,520 arrays, from 16 poses and four loop movements for each of the 976 held-out antibodies and two random poses for each of the 6,000 new ones.</p>

      <p><strong>Where it applies.</strong> The fix needs IMGT numbering of both chains and a mostly complete framework, with at least 60 anchor positions per chain and 130 in total. Heavy-chain-only inputs are rejected by design, so nanobodies (VHH) are not covered, and structures that lose 40% of their framework anchors get no token. The guard&apos;s germline profiles are human and mouse only, so rabbit, camelid and other species are untested. The main tests used predicted structures. In the separate robustness test on experimental structures, the guard rejected 33 of 11,316 eligible inputs (0.29%). We measured structural differences only. These results say nothing about binding or affinity.</p>

      <h2 id="why-it-went-unnoticed">Why it went unnoticed</h2>

      <p>Our structures were already stored close to one frame: a median of 1.4°, and at most 6.4°, from the canonical pose. A uniformly random rotation lands that close with probability about 7.4 × 10<sup>−5</sup>, so tests on the stored poses could not reveal the problem.</p>

      <h2 id="results">Results</h2>

      <div role="region" aria-label="Antibody tokenizer results" tabIndex={0}>
        <table aria-describedby="antibody-results-notes" style={{ minWidth: "36rem" }}>
          <thead><tr><th scope="col">Measure</th><th scope="col">Original</th><th scope="col">With the fix</th><th scope="col">Set</th></tr></thead>
          <tbody>
            <tr><th scope="row">Rotations with bit-identical stored tokens</th><td>0/9,760</td><td>9,760/9,760</td><td>976 held-out</td></tr>
            <tr><th scope="row">Learned-feature cosine under rotation, median</th><td>0.177</td><td>1.000</td><td>976 held-out</td></tr>
            <tr><th scope="row">Coordinate-value equivariance error, median</th><td>0.096 Å</td><td>1.4 × 10<sup>−14</sup> Å</td><td>976 held-out</td></tr>
            <tr><th scope="row">Decoding error relative to the original</th><td>1.000</td><td>0.999</td><td>976 held-out</td></tr>
            <tr><th scope="row">Same antibody ranked first across two poses</th><td>50/6,000</td><td>6,000/6,000</td><td>6,000 new</td></tr>
            <tr><th scope="row">CDR-H3 retrieval mAP, random pose</th><td>0.165<br /><small>[0.158, 0.172]</small></td><td>0.531<br /><small>[0.522, 0.541]</small></td><td>6,000 new</td></tr>
            <tr><th scope="row">VH–VL angle probe ρ, random pose</th><td>0.421<br /><small>[0.398, 0.444]</small></td><td>0.781<br /><small>[0.769, 0.793]</small></td><td>6,000 new</td></tr>
            <tr><th scope="row">Chain-label swaps rejected, with guard</th><td>–</td><td>976/976</td><td>976 held-out</td></tr>
          </tbody>
        </table>
      </div>
      <p id="antibody-results-notes"><small>The 6,000 new antibodies exclude the held-out set and training seeds. Self-retrieval asks whether the same antibody ranks first in a second pose. Loop retrieval looks for similar shapes only in other sequence clusters.</small></p>

      <h2 id="what-made-it-work">What made it work</h2>

      <p>The defect was in preprocessing, not in the network, so the fix belongs in preprocessing too and the trained weights stay untouched. Measuring the stored bytes, rather than floating-point activations, turned invariance into a pass-or-fail test. Testing the fix for its own failure modes found the chain-label swap before it could reach a downstream model.</p>

      <h2 id="how-we-measured">How we measured</h2>

      <ul>
        <li><strong>Preregistration.</strong> We froze the main protocol before testing. After observing the label-swap failure, we fixed the guard rules before evaluating them. A separate amendment specified the robustness tests before we analysed the pairs.</li>
        <li><strong>Stored bytes.</strong> Every token metric was computed from bfloat16 tokens written to disk, synced, closed and reopened. Each held-out antibody received 16 transforms: two identity controls, eight uniformly random rotations with translations, two near-180° rotations and four translations.</li>
        <li><strong>Compute.</strong> NVIDIA H100 GPUs, float32 arithmetic, deterministic algorithms, TF32 disabled and batch size 1. GPU and CPU cosines agreed to 3.4 × 10<sup>−7</sup>. The study used 2.49 GPU-hours, including 1.44 for the main study, 0.07 for the guard check and 0.98 for the robustness tests. The tokenizer stayed frozen.</li>
        <li><strong>Utility.</strong> Each of the 6,000 new antibodies received two independent random poses for self-retrieval. We estimated uncertainty by resampling CDR-H3 sequence clusters.</li>
      </ul>

      <h2 id="references">References</h2>

      <ul>
        <li><a href="https://arxiv.org/abs/2006.10739">Fourier features</a> (Tancik et al., 2020)</li>
        <li><a href="https://arxiv.org/abs/2110.03336">Frame averaging</a> (Puny et al., 2022)</li>
        <li><a href="https://proceedings.mlr.press/v202/kaba23a.html">Learned canonicalization</a> (Kaba et al., 2023)</li>
        <li><a href="https://doi.org/10.1093/bioinformatics/btv552">ANARCI numbering</a> (Dunbar &amp; Deane, 2016)</li>
        <li><a href="https://doi.org/10.1107/S0567739476001873">Kabsch superposition</a> (1976)</li>
      </ul>
    </>
  );
}
