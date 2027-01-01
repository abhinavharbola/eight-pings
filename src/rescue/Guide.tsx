export function Guide() {
  return (
    <>
      <p>
        <strong>1. Choose a search point.</strong> A and B are conflicting distress reports. Gold
        marks the most likely water, blue the least likely. Tap a cell to aim for free.
      </p>
      <p>
        <strong>2. Gather evidence.</strong> Ping costs one power and reports distance to the raft,
        rounded to a cell with up to one cell of noise. Bearing costs two and reports one of eight
        directions from your selected point.
      </p>
      <p>
        <strong>3. Follow the current.</strong> The ring or wedge describes the last reading. After
        each action the raft may drift by one cell. The heatmap updates for this movement. The arrow
        indicates the most likely drift direction.
      </p>
      <p>
        <strong>4. Send rescue.</strong> Spend two power to search the highlighted disk. The
        percentage sums the probability inside it. A miss narrows the search if you have enough power
        to try again. Two charges stay reserved for the last attempt.
      </p>
      <p>
        <strong>Beat the rival.</strong> Rescue the crew using less power than the computer. Compare
        both paths in the replay. Hint shows the rival's next choice for your evidence. It never
        spends a charge.
      </p>
      <p>
        Calm, Swell and Gale increase drift and noise and reduce the pickup radius from 2.5 to 2 to
        1.5 cells. Each saves separately. Use 1, 2 or 3 to switch tools, then focus the map and use
        arrows and Enter.
      </p>
    </>
  )
}
