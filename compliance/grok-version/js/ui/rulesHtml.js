/** rulesHtml.js — the in-game rules reference (summary of the design document, same text as the mock-up). */
export const RULES_HTML = `
<div class="rules">
  <h6>Board</h6>
  <ul><li>Top-down square grid. One token per square; tokens never share a square.</li>
      <li>Adjacent = shares a side (no diagonals). Most Directive options need adjacency.</li>
      <li>Line of sight is a straight line of squares with no buildings. Diagonals allowed for sight, not movement.</li></ul>
  <h6>Turn: three phases, then Opposition</h6>
  <ul><li><b>Movement:</b> each operative has 4 MP. Orthogonal step into an empty square costs 1; difficult terrain (crowd, rubble, park) costs 2. Unused MP is lost. No reactions.</li>
      <li><b>Directive:</b> every operative next to a valid target picks one option (or Pass). All choices lock before any resolve. One Directive per operative per turn.</li>
      <li><b>Resolution:</b> default order Talker, Paper, Enforcer, Scout. Results update meters, documents and tokens. Opposition then takes its own turn.</li></ul>
  <h6>Directive options</h6>
  <ul><li>Options are filtered by role, items, intel and meters; unmet requirements are omitted.</li>
      <li>Risk: <b>Low</b> usually works; <b>Moderate</b> can fail; <b>High</b> often fails. Failures can cost PC or Public Order.</li>
      <li>Risk improves one step with a supporting factor (Paper countersign, Enforcer presence, prior Scout observation). PC is paid when the directive is filed.</li></ul>
  <h6>Meters</h6>
  <ul><li><b>Political Capital:</b> at 0 the Regional Security Office assumes the file. <b>Public Order:</b> lower is worse. Falling to Disturbed during an assignment costs 3 PC. Starting there does not.</li>
      <li><b>Levy</b> is the Watched income charge: −1 PC a day, or −2 at Referred. <b>Interest</b> is only the Directorate loan's +2 Heat.</li>
      <li><b>Attend Site</b> is the button. Deploy remains the verb. A day the Desk names is a <b>directed assignment</b>.</li>
      <li><b>Compliance:</b> per target, 0-100%. The mission's win condition says what is required.</li></ul>
  <h6>Information</h6>
  <ul><li>Cells outside the operatives' sight are darker; unexplored cells are black. Entering or seeing a cell reveals it for the mission.</li></ul>
  <h6>Controls</h6>
  <ul><li>Click an operative (map or sidebar) to select. Click a highlighted cell to move. The bottom-bar button advances the phase.</li>
      <li>Add <code>?seed=123</code> to the page address for repeatable results.</li></ul>
</div>`;
