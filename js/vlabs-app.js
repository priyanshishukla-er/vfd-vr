(() => {
  "use strict";

  const PRETEST_DATA = [
    {
      question: "Which parameter is primarily varied by a VFD to control the speed of a 3-phase AC induction motor?",
      answers: {
        a: "Supply frequency and voltage proportionally (V/f)",
        b: "Only the rotor winding resistance",
        c: "Only the supply DC current",
        d: "Number of stator poles mechanically"
      },
      explanations: {
        a: "Correct! A VFD varies output frequency while keeping the V/f ratio constant to maintain rated magnetic flux.",
        b: "Incorrect. Squirrel-cage induction motors do not allow external rotor resistance control.",
        c: "Incorrect. An induction motor runs on 3-phase AC, not pure DC.",
        d: "Incorrect. The number of poles is fixed by stator winding construction."
      },
      correctAnswer: "a"
    },
    {
      question: "Before touching any power terminals inside a VFD control panel, what is the FIRST mandatory safety procedure?",
      answers: {
        a: "Press the RUN button to test motor direction",
        b: "Turn OFF the Main MCCB, apply LOTO, and verify 0 V on the DC Bus",
        c: "Disconnect the speed potentiometer",
        d: "Reset all drive parameters to factory defaults"
      },
      explanations: {
        a: "Incorrect. Energizing the drive while wiring is hazardous.",
        b: "Correct! LOTO and verifying zero voltage (including DC bus discharge) prevents electrical shock.",
        c: "Incorrect. Control wiring does not isolate 415 V power.",
        d: "Incorrect. Parameter reset does not remove hazardous electrical energy."
      },
      correctAnswer: "b"
    },
    {
      question: "On a standard industrial VFD, which terminals are used for the 3-phase AC incoming power supply?",
      answers: {
        a: "U/T1, V/T2, W/T3",
        b: "DI1, DI2, COM",
        c: "R/L1, S/L2, T/L3",
        d: "+10V, AI1, GND"
      },
      explanations: {
        a: "Incorrect. U/T1, V/T2, W/T3 are inverter outputs connected to the motor. Connecting mains here destroys the VFD.",
        b: "Incorrect. DI1, DI2, COM are low-voltage digital control inputs.",
        c: "Correct! R/L1, S/L2, T/L3 are the 3-phase AC power input terminals.",
        d: "Incorrect. +10V, AI1, GND are analog speed reference terminals."
      },
      correctAnswer: "c"
    },
    {
      question: "What is the synchronous speed of a 4-pole 3-phase induction motor operating at 50 Hz?",
      answers: { a: "1000 RPM", b: "1500 RPM", c: "3000 RPM", d: "750 RPM" },
      explanations: {
        a: "Incorrect. 1000 RPM corresponds to a 6-pole motor at 50 Hz.",
        b: "Correct! Ns = 120 × f / P = (120 × 50) / 4 = 1500 RPM.",
        c: "Incorrect. 3000 RPM corresponds to a 2-pole motor.",
        d: "Incorrect. 750 RPM corresponds to an 8-pole motor."
      },
      correctAnswer: "b"
    },
    {
      question: "What is the approximate nominal DC bus voltage of a VFD supplied by 415 V 3-phase AC mains?",
      answers: { a: "24 V DC", b: "230 V DC", c: "560–585 V DC", d: "1000 V DC" },
      explanations: {
        a: "Incorrect. 24 V DC is the internal control logic supply.",
        b: "Incorrect. 230 V is single-phase AC voltage.",
        c: "Correct! 3-phase full-wave rectification yields Vdc ≈ 1.35 × 415 V ≈ 560–585 V DC.",
        d: "Incorrect. 1000 V DC exceeds the overvoltage trip limit of a 415 V drive."
      },
      correctAnswer: "c"
    },
    {
      question: "Why should Protective Earth (PE) continuity between VFD chassis and motor frame be verified before power-up?",
      answers: {
        a: "To increase motor synchronous speed",
        b: "To ensure a low-impedance fault path for electrical safety and EMI shielding",
        c: "To calibrate the analog speed potentiometer",
        d: "To boost the DC bus voltage"
      },
      explanations: {
        a: "Incorrect. Earthing does not alter synchronous speed.",
        b: "Correct! Solid PE bonding (< 1 Ω) protects personnel and drains high-frequency PWM noise.",
        c: "Incorrect. Potentiometer calibration uses +10V/AI1/GND.",
        d: "Incorrect. Earthing does not boost DC bus voltage."
      },
      correctAnswer: "b"
    },
    {
      question: "Which semiconductor power switches are most commonly used in the inverter stage of a modern low-voltage industrial VFD?",
      answers: {
        a: "IGBTs (Insulated Gate Bipolar Transistors)",
        b: "Vacuum tubes",
        c: "Zener diodes",
        d: "Mechanical reed relays"
      },
      explanations: {
        a: "Correct! Six IGBTs switch rapidly using PWM to synthesize variable-frequency 3-phase AC output.",
        b: "Incorrect. Vacuum tubes are not used in industrial motor drives.",
        c: "Incorrect. Zener diodes are used for low-power voltage regulation, not high-power PWM inversion.",
        d: "Incorrect. Mechanical relays cannot switch at kilohertz PWM carrier frequencies."
      },
      correctAnswer: "a"
    },
    {
      question: "Why should low-voltage control cables (DI1, AI1) be routed separately from 415 V power cables inside a VFD panel?",
      answers: {
        a: "To reduce electromagnetic interference (EMI) and erratic speed commands",
        b: "Because control wires carry higher current than motor cables",
        c: "To increase the motor's rated horsepower",
        d: "Because PWM drives only run if control wires are longer than 20 meters"
      },
      explanations: {
        a: "Correct! High-frequency PWM switching on power cables induces noise into nearby analog/digital control signals.",
        b: "Incorrect. Control wires carry only milliamps at low voltage (0–10 V / 24 V DC).",
        c: "Incorrect. Cable routing does not change motor horsepower.",
        d: "Incorrect. Excessively long control cables actually increase noise pickup."
      },
      correctAnswer: "a"
    },
    {
      question: "What happens if 3-phase AC mains power (L1, L2, L3) is accidentally wired to the VFD output terminals (U/T1, V/T2, W/T3)?",
      answers: {
        a: "The motor runs in reverse smoothly",
        b: "The VFD automatically swaps input and output internally",
        c: "Severe damage or destruction of the IGBT inverter bridge occurs immediately on energization",
        d: "The VFD display simply shows a low-battery icon"
      },
      explanations: {
        a: "Incorrect. Reversing rotation is done by swapping two motor output leads, never connecting mains to outputs.",
        b: "Incorrect. VFDs cannot reverse rectifier and inverter power stages.",
        c: "Correct! Applying AC mains directly across the IGBT output bridge causes catastrophic short-circuit failure.",
        d: "Incorrect. It causes an immediate hardware fault/damage, not a battery warning."
      },
      correctAnswer: "c"
    },
    {
      question: "What is the standard voltage range of an analog speed potentiometer connected to terminal AI1 on most industrial VFDs?",
      answers: {
        a: "0 to 10 V DC",
        b: "0 to 415 V AC",
        c: "110 to 230 V AC",
        d: "500 to 600 V DC"
      },
      explanations: {
        a: "Correct! A 10 kΩ potentiometer supplied by the VFD's +10 V reference provides 0–10 V DC to AI1 for 0–50 Hz speed control.",
        b: "Incorrect. Applying 415 V AC to AI1 will destroy the control board.",
        c: "Incorrect. Analog inputs are low-voltage DC signals, not AC mains.",
        d: "Incorrect. 500–600 V DC is the power DC bus voltage, not an analog reference."
      },
      correctAnswer: "a"
    }
  ];

  const POSTTEST_DATA = [
    {
      question: "A VFD trips with fault code OC1 (Overcurrent during Acceleration) immediately when starting a loaded conveyor. What is the first logical corrective step?",
      answers: {
        a: "Decrease Acceleration Time (P2.01) to 0.2 s",
        b: "Increase Acceleration Time (P2.01) to allow smoother current ramp-up",
        c: "Disconnect the PE earth wire",
        d: "Swap R/L1 and U/T1 wires"
      },
      explanations: {
        a: "Incorrect. Shorter acceleration time demands higher starting current.",
        b: "Correct! Increasing P2.01 lowers df/dt and keeps starting current within safe limits.",
        c: "Incorrect. Disconnecting PE is unsafe.",
        d: "Incorrect. Swapping input and output terminals destroys the inverter."
      },
      correctAnswer: "b"
    },
    {
      question: "During rapid stopping of a high-inertia fan, the VFD displays fault OU2 (Overvoltage during Deceleration). What causes this fault?",
      answers: {
        a: "Regenerative braking energy feeds back from the motor into the DC bus capacitors, raising DC bus voltage above the trip limit",
        b: "The 10 kΩ speed potentiometer is turned to zero",
        c: "One incoming AC phase is missing",
        d: "The motor rated voltage P1.01 is set too low"
      },
      explanations: {
        a: "Correct! Too-short deceleration time (P2.02) causes the motor to regenerate energy into the DC bus.",
        b: "Incorrect. Zero reference commands a normal stop.",
        c: "Incorrect. Missing phase triggers PF (Phase Loss), not OU2.",
        d: "Incorrect. Low P1.01 affects flux, not regenerative bus overvoltage."
      },
      correctAnswer: "a"
    },
    {
      question: "If a 415 V, 50 Hz motor operates at 25 Hz under constant V/f control, what is the approximate VFD output line voltage?",
      answers: { a: "415 V", b: "207.5 V", c: "100 V", d: "585 V" },
      explanations: {
        a: "Incorrect. Full 415 V at 25 Hz would saturate the magnetic core.",
        b: "Correct! Constant V/f = 415 / 50 = 8.3 V/Hz; at 25 Hz, V = 8.3 × 25 = 207.5 V.",
        c: "Incorrect. 100 V would severely under-flux the motor.",
        d: "Incorrect. 585 V is the DC bus voltage."
      },
      correctAnswer: "b"
    },
    {
      question: "The VFD displays fault code PF (Input Phase Loss). What is the safest troubleshooting sequence?",
      answers: {
        a: "Press RUN repeatedly until the motor starts",
        b: "Increase P2.01 acceleration time",
        c: "Verify incoming voltages, turn MCCB OFF, tighten/reconnect the open input phase wire, re-energize, and press RESET",
        d: "Remove motor wires U/V/W while power is ON"
      },
      explanations: {
        a: "Incorrect. Running on phase loss damages the rectifier and DC bus.",
        b: "Incorrect. Ramp time does not resolve an open supply phase.",
        c: "Correct! Always isolate power (MCCB OFF) before repairing an open power conductor.",
        d: "Incorrect. Never disconnect live motor leads."
      },
      correctAnswer: "c"
    },
    {
      question: "When P0.01 is set to 1 (External Terminal) and the Emergency Stop NC contact opens, what happens?",
      answers: {
        a: "EF0 (External Fault) trips and disables drive output",
        b: "Motor speed doubles automatically",
        c: "DC bus voltage drops to 24 V immediately",
        d: "Motor direction reverses"
      },
      explanations: {
        a: "Correct! Opening the E-Stop safety interlock triggers EF0 and halts the drive safely.",
        b: "Incorrect. Safety interlocks always stop motion.",
        c: "Incorrect. DC bus capacitors discharge gradually only after power isolation.",
        d: "Incorrect. E-Stop does not reverse rotation."
      },
      correctAnswer: "a"
    },
    {
      question: "Why must motor rated current (P1.03) be entered accurately from the nameplate during parameterization?",
      answers: {
        a: "It sets the 7-segment LED brightness",
        b: "It calibrates the VFD electronic thermal overload protection to prevent stator winding burnout",
        c: "It changes incoming mains frequency to 60 Hz",
        d: "It bypasses the MCCB circuit breaker"
      },
      explanations: {
        a: "Incorrect. P1.03 has no effect on display brightness.",
        b: "Correct! The drive uses P1.03 for I²t electronic thermal overload protection.",
        c: "Incorrect. Mains frequency is fixed by the grid.",
        d: "Incorrect. MCCB operates independently."
      },
      correctAnswer: "b"
    },
    {
      question: "During pre-power Digital Multimeter testing, what resistance reading between VFD input (R/L1) and output (U/T1) confirms safe isolation?",
      answers: {
        a: "0.0 Ω (Dead short)",
        b: "OL / Open Loop (> 10 MΩ)",
        c: "4.8 Ω",
        d: "100 Ω"
      },
      explanations: {
        a: "Incorrect. 0 Ω indicates a dangerous direct short circuit.",
        b: "Correct! High resistance / OL confirms no accidental jumper or internal short between AC input and inverter output.",
        c: "Incorrect. 4.8 Ω is typical of motor stator winding resistance, not input-to-output isolation.",
        d: "Incorrect. 100 Ω indicates severe insulation breakdown or faulty wiring."
      },
      correctAnswer: "b"
    },
    {
      question: "After isolating the Main MCCB on a 415 V VFD, why must a technician wait and verify DC bus voltage before servicing?",
      answers: {
        a: "Electrolytic DC bus capacitors can hold lethal high voltage (~585 V DC) for several minutes after power-off",
        b: "The keypad buttons lock mechanically for 10 minutes",
        c: "The motor windings generate 415 V AC indefinitely at standstill",
        d: "The PE ground wire becomes live when MCCB is OFF"
      },
      explanations: {
        a: "Correct! Stored energy in the DC bus capacitor bank poses a severe shock hazard until bled down to 0 V.",
        b: "Incorrect. Keypad buttons do not lock mechanically.",
        c: "Incorrect. A stationary induction motor generates zero voltage.",
        d: "Incorrect. PE earth remains at ground potential."
      },
      correctAnswer: "a"
    },
    {
      question: "If a 3-phase motor spins in the opposite direction to what is required during initial commissioning, how can a technician reverse it safely?",
      answers: {
        a: "Swap two incoming power lines (L1 and L2) while power is ON",
        b: "Isolate power (MCCB OFF), verify 0 V, and swap any two motor output leads (e.g., V/T2 and W/T3) — or change direction parameter",
        c: "Disconnect the PE earth wire",
        d: "Reduce P1.01 rated voltage to 200 V"
      },
      explanations: {
        a: "Incorrect. Swapping AC input phases on a VFD does NOT change motor direction (the rectifier converts AC to DC first), and working live is unsafe.",
        b: "Correct! Swapping any two motor output phases (after LOTO) or toggling the drive direction command reverses phase sequence.",
        c: "Incorrect. Disconnecting PE is hazardous and does not reverse rotation.",
        d: "Incorrect. Lowering voltage reduces torque without reversing direction."
      },
      correctAnswer: "b"
    },
    {
      question: "Which VFD parameter controls whether the drive starts from the front keypad RUN button or an external panel selector switch wired to DI1?",
      answers: {
        a: "P0.01 (Run Command Source)",
        b: "P1.04 (Motor Rated Speed)",
        c: "P2.02 (Deceleration Time)",
        d: "P1.02 (Motor Rated Frequency)"
      },
      explanations: {
        a: "Correct! P0.01 selects between Keypad (0) and External Control Terminal DI1 (1).",
        b: "Incorrect. P1.04 defines motor nameplate RPM.",
        c: "Incorrect. P2.02 defines stopping ramp duration.",
        d: "Incorrect. P1.02 sets motor base frequency."
      },
      correctAnswer: "a"
    }
  ];

  const SECTIONS = {
    aim: `
      <h2>Aim</h2>
      <p>To perform safe power and control circuit wiring, pre-energization multimeter verification, motor nameplate parameterization, no-load V/f speed testing, and systematic fault troubleshooting of a 3-phase Industrial Variable Frequency Drive (VFD) control panel.</p>
    `,
    theory: `
      <h2>Introduction</h2>
      <p>A <strong>Variable Frequency Drive (VFD)</strong> is a power electronic motor controller that regulates the speed and torque of a 3-phase AC induction motor by varying the frequency and voltage supplied to the stator windings. Widely used in industrial pumps, fans, conveyors, and compressors, VFDs provide soft starting, precise speed control, and major energy savings.</p>
      <div class="vl-formula">N<sub>s</sub> = (120 &times; f) / P &nbsp;&nbsp;|&nbsp;&nbsp; For 4-pole motor at 50 Hz: N<sub>s</sub> = 1500 RPM (Rated: 1440 RPM)</div>
      <h2>Internal Stages of an Industrial VFD</h2>
      <ul>
        <li><strong>Rectifier Stage (AC to DC):</strong> A 3-phase full-wave diode bridge converts incoming 415 V AC (<code>R/L1, S/L2, T/L3</code>) into DC.</li>
        <li><strong>DC Bus (Filter Stage):</strong> Electrolytic capacitors smooth the DC voltage to approximately <strong>560–585 V DC</strong> (1.35 &times; V<sub>LL</sub>).</li>
        <li><strong>Inverter Stage (DC to Variable AC):</strong> Six IGBTs use Pulse Width Modulation (PWM) to synthesize variable-frequency, variable-voltage 3-phase power at <code>U/T1, V/T2, W/T3</code>.</li>
      </ul>
      <figure class="vl-diagram">
        <img src="./experiment/images/vfd-panel-diagram.svg" alt="3-Phase Industrial VFD Panel Wiring Schematic">
        <figcaption>Figure 1: 3-Phase Industrial VFD Control Panel Power &amp; Control Wiring Schematic</figcaption>
      </figure>
      <h2>Constant V/f Ratio &amp; Common Fault Codes</h2>
      <p>To maintain rated air-gap magnetic flux without core saturation, the VFD keeps the voltage-to-frequency ratio constant up to base frequency (<code>415 V / 50 Hz = 8.3 V/Hz</code>).</p>
      <table class="vl-table">
        <thead>
          <tr><th>Fault Code</th><th>Condition</th><th>Primary Root Cause</th><th>Standard Corrective Action</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>OC1</strong></td><td>Overcurrent during Acceleration</td><td>Accel time (<code>P2.01</code>) too short or mechanical jam</td><td>Increase <code>P2.01</code> (≥ 5.0 s), inspect load, press RESET</td></tr>
          <tr><td><strong>OU2</strong></td><td>DC Bus Overvoltage on Decel</td><td>Decel time (<code>P2.02</code>) too short; regenerative spike &gt; 780 V</td><td>Increase <code>P2.02</code> (≥ 5.0 s) or install braking resistor</td></tr>
          <tr><td><strong>EF0</strong></td><td>External Fault / Interlock</td><td>E-Stop NC button latched or open <code>DI1/COM</code> loop</td><td>Release E-Stop / inspect control loop, press RESET</td></tr>
          <tr><td><strong>PF</strong></td><td>Input Phase Loss</td><td>Loose or open incoming supply phase (<code>R/S/T</code>)</td><td>Switch MCCB OFF, tighten/reconnect phase wire, re-energize</td></tr>
        </tbody>
      </table>
    `,
    procedure: `
      <h2>Step-by-Step Laboratory Procedure</h2>
      <p>The interactive simulation strictly follows these seven sequential industrial laboratory steps:</p>
      <ol>
        <li><strong>Step 1 — Safety Lockout &amp; Zero-Energy Verification (LOTO):</strong> Confirm the 3-Phase Main MCCB is <strong>OFF</strong>, LOTO padlock tag is applied, and VFD DC Bus reads <strong>0 V DC</strong> before touching any terminals.</li>
        <li><strong>Step 2 — Panel Power, Earth &amp; Control Wiring:</strong> Connect MCCB <code>L1, L2, L3</code> to VFD <code>R/L1, S/L2, T/L3</code>; connect VFD <code>U/T1, V/T2, W/T3</code> to Motor <code>U1, V1, W1</code>; bond <code>PE</code> across Panel, VFD, and Motor; wire External FWD Switch (<code>COM, DI1</code>) and 10 kΩ Speed Potentiometer (<code>AI1</code>). Click <em>Verify Panel Wiring</em>.</li>
        <li><strong>Step 3 — Pre-Power Digital Multimeter (DMM) Check:</strong> Set DMM to <strong>Ω / Continuity</strong> and verify Earth Continuity (&lt; 1 Ω), Input–Output Isolation (OL / &gt; 10 MΩ), and balanced Motor Stator Windings (~4.8 Ω).</li>
        <li><strong>Step 4 — Panel Energization &amp; Voltage Check:</strong> Close the 3-Phase MCCB to <strong>ON</strong>, measure 415 V AC across <code>L1–L2–L3</code>, and verify DC Bus charges to <strong>585 V DC</strong> with VFD showing <code>rdy</code>.</li>
        <li><strong>Step 5 — VFD Parameterization:</strong> Configure <code>P0.01=1</code> (Ext DI1), <code>P0.02=1</code> (Pot AI1), <code>P1.01=415 V</code>, <code>P1.02=50 Hz</code>, <code>P1.03=7.5 A</code>, <code>P1.04=1440 RPM</code>, <code>P2.01=5.0 s</code>, and <code>P2.02=5.0 s</code>. Save &amp; verify parameters.</li>
        <li><strong>Step 6 — No-Load Run Test &amp; V/f Telemetry:</strong> Start the drive, vary frequency from 10 Hz to 50 Hz via the speed potentiometer, observe the live V/f graph and motor rotation, and record readings in the Observation Table.</li>
        <li><strong>Step 7 — Industrial Fault Injection &amp; Troubleshooting:</strong> Inject each of the 4 plant faults (<strong>OC1, OU2, EF0, PF</strong>), apply the proper physical or parameter fix, press <strong>STOP/RST</strong> on the VFD, and verify all 4 faults are resolved.</li>
      </ol>
      <p><button class="vl-pill-btn" id="btnJumpSim">Launch Step-by-Step Simulation &rarr;</button></p>
    `,
    simulation: `
      <div class="sim-embed-bar">
        <span style="font-size:14px;color:#334155;font-weight:600;">Perform Steps 1 through 7 in order inside the interactive VFD Panel Workbench below:</span>
        <a class="vl-pill-btn" style="text-decoration:none;padding:7px 14px;font-size:13px;" href="./experiment/simulation/index.html" target="_blank">Open Simulation in Full Tab &#8599;</a>
      </div>
      <iframe class="sim-frame" src="./experiment/simulation/index.html" title="Industrial VFD Virtual Lab Simulation"></iframe>
    `,
    references: `
      <h2>Text Books</h2>
      <ul>
        <li>B. K. Bose, <em>Modern Power Electronics and AC Drives</em>, Prentice Hall / Pearson Education.</li>
        <li>G. K. Dubey, <em>Fundamentals of Electrical Drives</em> (2nd Edition), Narosa Publishing House.</li>
        <li>N. Mohan, T. M. Undeland, and W. P. Robbins, <em>Power Electronics: Converters, Applications, and Design</em>, Wiley.</li>
        <li>P. C. Sen, <em>Principles of Electric Machines and Power Electronics</em>, Wiley.</li>
      </ul>
      <h2>Industrial Standards &amp; Official Technical Guides</h2>
      <ul>
        <li><a href="https://cdn.logic-control.com/media/abb/BasicVFDTroubleshooting.pdf" target="_blank" rel="noopener noreferrer">ABB — Basic Variable Frequency Drives (VFD) Troubleshooting Guide (PDF)</a></li>
        <li><a href="https://webstore.iec.ch/en/publication/62103" target="_blank" rel="noopener noreferrer">IEC 61800-5-1:2022 — Adjustable Speed Electrical Power Drive Systems (Safety Requirements)</a></li>
        <li><a href="https://www.ti.com/lit/pdf/slyy080" target="_blank" rel="noopener noreferrer">Texas Instruments — Isolation in AC Motor Drives: Understanding IEC 61800-5-1 (PDF)</a></li>
        <li><a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147" target="_blank" rel="noopener noreferrer">OSHA 29 CFR 1910.147 — The Control of Hazardous Energy (Lockout/Tagout — LOTO)</a></li>
      </ul>
      <h2>Web &amp; Video Learning Resources</h2>
      <ul>
        <li><a href="https://www.emotron.in/guide/what-is-a-vfd-variable-frequency-drive-and-where-is-it-used/" target="_blank" rel="noopener noreferrer">Emotron Technical Guide — What is a VFD? Working Principle, Stages &amp; Wiring Best Practices</a></li>
        <li><a href="https://www.youtube.com/watch?v=tyqeBerrtF8" target="_blank" rel="noopener noreferrer">YouTube Tutorial — Variable Frequency Drive (VFD) Basic Principle, Wiring Guide, Fault Troubleshoot &amp; Programming</a></li>
      </ul>
    `,
    feedback: `
      <h2>Experiment Feedback</h2>
      <p>Share your experience with the <strong>Troubleshooting Industrial VFD Panel Wiring and Parameterization</strong> Virtual Lab.</p>
      <form class="fb-form" id="feedbackForm">
        <label>Your Name <input type="text" id="fbName" required placeholder="Enter your name"></label>
        <label>Institute / Department <input type="text" id="fbInst" required placeholder="e.g., Electrical Engineering"></label>
        <label>Simulation Usability Rating
          <select id="fbRate">
            <option value="5">5 - Excellent &amp; Very User Friendly</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Average</option>
            <option value="2">2 - Needs Improvement</option>
          </select>
        </label>
        <label>Comments / Suggestions <textarea id="fbMsg" rows="4" placeholder="Share suggestions to improve this Virtual Lab..."></textarea></label>
        <div><button type="submit" class="vl-pill-btn">Submit Feedback</button></div>
        <div id="fbResult" style="font-weight:700;color:#059669;"></div>
      </form>
    `
  };

  function renderQuiz(container, title, questions) {
    let html = `<h2>${title}</h2><p>Select the best answer for all ${questions.length} questions and click <strong>Submit Answers</strong> to view instant explanations.</p>`;
    questions.forEach((q, idx) => {
      const opts = Object.entries(q.answers)
        .map(([key, txt]) => `
          <label class="quiz-opt">
            <input type="radio" name="q_${idx}" value="${key}"> <strong>${key.toUpperCase()}.</strong> ${txt}
          </label>
        `)
        .join("");
      html += `
        <div class="quiz-card" data-qidx="${idx}">
          <div class="quiz-q">Q${idx + 1}. ${q.question}</div>
          ${opts}
          <div class="quiz-exp" id="exp_${idx}"></div>
        </div>
      `;
    });
    html += `
      <div class="quiz-actions">
        <button class="vl-pill-btn" id="btnGradeQuiz">Submit Answers</button>
        <span class="quiz-score" id="quizScore"></span>
      </div>
    `;
    container.innerHTML = html;

    document.getElementById("btnGradeQuiz").addEventListener("click", () => {
      let score = 0;
      questions.forEach((q, idx) => {
        const chosen = document.querySelector(`input[name="q_${idx}"]:checked`);
        const expEl = document.getElementById(`exp_${idx}`);
        if (!chosen) {
          expEl.className = "quiz-exp wrong";
          expEl.textContent = `Not answered. Correct answer: ${q.correctAnswer.toUpperCase()}. ${q.explanations[q.correctAnswer]}`;
          return;
        }
        const val = chosen.value;
        if (val === q.correctAnswer) {
          score++;
          expEl.className = "quiz-exp correct";
          expEl.textContent = q.explanations[val];
        } else {
          expEl.className = "quiz-exp wrong";
          expEl.textContent = `${q.explanations[val]} (Correct: ${q.correctAnswer.toUpperCase()})`;
        }
      });
      document.getElementById("quizScore").textContent = `Your Score: ${score} / ${questions.length}`;
    });
  }

  function loadSection(sectionKey) {
    const content = document.getElementById("sectionContent");
    document.querySelectorAll(".vl-nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === sectionKey);
    });

    if (sectionKey === "pretest") {
      renderQuiz(content, "Pretest — Fundamentals of VFD & Panel Safety", PRETEST_DATA);
      return;
    }
    if (sectionKey === "posttest") {
      renderQuiz(content, "Posttest — VFD Parameterization & Fault Troubleshooting", POSTTEST_DATA);
      return;
    }

    content.innerHTML = SECTIONS[sectionKey] || SECTIONS.aim;

    if (sectionKey === "procedure") {
      const jumpBtn = document.getElementById("btnJumpSim");
      if (jumpBtn) jumpBtn.addEventListener("click", () => loadSection("simulation"));
    }

    if (sectionKey === "feedback") {
      const form = document.getElementById("feedbackForm");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          document.getElementById("fbResult").textContent = "✓ Thank you! Your feedback has been recorded locally.";
          form.reset();
        });
      }
    }
  }

  // Sidebar & Breadcrumb navigation
  document.querySelectorAll(".vl-nav-item").forEach((btn) => {
    btn.addEventListener("click", () => loadSection(btn.dataset.section));
  });
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      loadSection(a.dataset.nav);
    });
  });

  // Hamburger collapse
  document.getElementById("btnSidebarToggle").addEventListener("click", () => {
    document.getElementById("vlLayout").classList.toggle("collapsed");
  });

  // Star rating & modals
  const starBtns = document.querySelectorAll("#starRating button");
  starBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = Number(btn.dataset.star);
      starBtns.forEach((s) => s.classList.toggle("dim", Number(s.dataset.star) > val));
    });
  });

  const modal = document.getElementById("vlModal");
  function openModal(title, html) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = html;
    modal.hidden = false;
  }
  document.getElementById("btnCloseModal").addEventListener("click", () => { modal.hidden = true; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });

  document.getElementById("btnRateMe").addEventListener("click", () => {
    openModal("Rate This Virtual Lab", `<p>Thank you for rating the <strong>Industrial VFD Troubleshooting Virtual Lab</strong>! You can also submit detailed feedback in the <strong>Feedback</strong> tab.</p>`);
  });

  document.getElementById("btnReportBug").addEventListener("click", () => {
    openModal("Report a Bug", `<p>Found a wiring, display, or parameter issue? Please note the step number (Steps 1–7) and report it to your lab instructor or submit details under the <strong>Feedback</strong> tab.</p>`);
  });

  // Initial view: Aim
  loadSection("aim");
})();
