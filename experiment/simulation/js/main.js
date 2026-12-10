(() => {
  "use strict";

  // ==========================
  // REQUIRED PANEL CONNECTIONS
  // ==========================
  const REQUIRED_WIRES = [
    { id: "w_L1", a: "mccb_L1", b: "vfd_R", color: "#dc2626", label: "MCCB L1 → VFD R/L1 (Phase R)" },
    { id: "w_L2", a: "mccb_L2", b: "vfd_S", color: "#ca8a04", label: "MCCB L2 → VFD S/L2 (Phase S)" },
    { id: "w_L3", a: "mccb_L3", b: "vfd_T", color: "#2563eb", label: "MCCB L3 → VFD T/L3 (Phase T)" },
    { id: "w_PE1", a: "mccb_PE", b: "vfd_PE", color: "#16a34a", dashed: true, label: "Panel PE → VFD PE (Earth)" },
    { id: "w_PE2", a: "vfd_PE", b: "mot_PE", color: "#16a34a", dashed: true, label: "VFD PE → Motor PE (Frame Earth)" },
    { id: "w_U", a: "vfd_U", b: "mot_U1", color: "#92400e", label: "VFD U/T1 → Motor U1" },
    { id: "w_V", a: "vfd_V", b: "mot_V1", color: "#1e293b", label: "VFD V/T2 → Motor V1" },
    { id: "w_W", a: "vfd_W", b: "mot_W1", color: "#64748b", label: "VFD W/T3 → Motor W1" },
    { id: "w_COM", a: "vfd_COM", b: "ctrl_COM", color: "#0f766e", label: "VFD COM → Switch COM" },
    { id: "w_DI1", a: "vfd_DI1", b: "ctrl_DI1", color: "#ea580c", label: "VFD DI1 → External FWD Switch" },
    { id: "w_AI1", a: "vfd_AI1", b: "ctrl_AI1", color: "#7c3aed", label: "VFD AI1 → Speed Pot (0–10V)" },
  ];

  // ==========================
  // DEFAULT VFD PARAMETERS
  // ==========================
  const PARAM_META = [
    { code: "P0.01", name: "Run Command Source", type: "select", options: { "0": "0: Keypad", "1": "1: Ext DI1" }, target: "1", initial: "0" },
    { code: "P0.02", name: "Freq Reference Source", type: "select", options: { "0": "0: Keypad", "1": "1: Pot AI1" }, target: "1", initial: "0" },
    { code: "P1.01", name: "Motor Rated Voltage (V)", type: "number", min: 200, max: 480, step: 1, target: 415, initial: 380 },
    { code: "P1.02", name: "Motor Rated Freq (Hz)", type: "number", min: 30, max: 60, step: 1, target: 50, initial: 50 },
    { code: "P1.03", name: "Motor Rated Current (A)", type: "number", min: 1, max: 30, step: 0.1, target: 7.5, initial: 5.0 },
    { code: "P1.04", name: "Motor Rated Speed (RPM)", type: "number", min: 700, max: 3000, step: 10, target: 1440, initial: 1440 },
    { code: "P2.01", name: "Accel Time (s)", type: "number", min: 0.5, max: 30, step: 0.5, target: 5.0, initial: 2.0 },
    { code: "P2.02", name: "Decel Time (s)", type: "number", min: 0.5, max: 30, step: 0.5, target: 5.0, initial: 2.0 },
  ];

  const STEP_INSTRUCTIONS = {
    1: "Verify Lockout/Tagout (LOTO): confirm Main MCCB is OFF and VFD DC Bus is 0 V before touching any wiring.",
    2: "Connect all 11 power, earth, and control wires by clicking pairs of terminals (or click 'Auto-Wire Demo'), then click Verify Panel Wiring.",
    3: "Switch the Digital Multimeter dial to Ω / Continuity and complete all 3 safety probe checks before energizing.",
    4: "Close the 3-Phase Main MCCB to ON, verify 415 V AC across L1–L2–L3, and watch the VFD DC Bus charge to 585 V DC.",
    5: "Program motor nameplate parameters (415 V, 50 Hz, 7.5 A, 1440 RPM) and ramp times (≥ 3.0 s), then click Save & Verify.",
    6: "Start the motor (External FWD Switch or VFD RUN), vary the 10 kΩ Speed Potentiometer (10–50 Hz), and record V/f observations.",
    7: "Inject each industrial fault (OC1, OU2, EF0, PF), apply the safe physical or parameter fix, and press STOP/RST on the VFD.",
  };

  // ==========================
  // APPLICATION STATE
  // ==========================
  const state = {
    currentStep: 1,
    maxUnlockedStep: 1,
    lotoVerified: false,
    wires: [], // array of { id, a, b, color, dashed }
    selectedTerm: null,
    wiringVerified: false,
    dmmMode: "OFF",
    dmmChecks: { pe: false, iso: false, wind: false },
    mccbOn: false,
    vacVerified: false,
    dcBusV: 0,
    params: {},
    paramsSaved: false,
    keypadMode: "MONITOR", // MONITOR | PRG_CODE | PRG_VAL
    keypadParamIdx: 0,
    keypadFreqRef: 25,
    potFreqRef: 0,
    extFwdOn: false,
    estopPressed: false,
    driveRunning: false,
    actualFreq: 0,
    motorAngle: 0,
    observations: [],
    activeFault: null, // null | 'OC1' | 'OU2' | 'EF0' | 'PF'
    solvedFaults: new Set(),
    experimentCompleted: false,
    hintsEnabled: true,
  };

  PARAM_META.forEach((p) => { state.params[p.code] = p.initial; });

  // ==========================
  // DOM HELPERS
  // ==========================
  const $ = (id) => document.getElementById(id);
  const qs = (sel) => document.querySelectorAll(sel);

  function logEvent(msg, type = "info") {
    const feed = $("logFeed");
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    const line = document.createElement("div");
    line.className = `log-line ${type}`;
    line.textContent = `[${ts}] ${msg}`;
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
  }

  function setStatus(text, kind = "") {
    const el = $("instStatus");
    el.textContent = text;
    el.className = `inst-status ${kind}`;
  }

  // ==========================
  // STEPPER & NAVIGATION
  // ==========================
  function goToStep(step) {
    if (step > state.maxUnlockedStep) {
      setStatus(`Complete Step ${state.maxUnlockedStep} first!`, "error");
      return;
    }
    state.currentStep = step;
    qs(".step-pill").forEach((btn) => {
      const s = Number(btn.dataset.step);
      btn.classList.remove("active", "done", "completed-active", "locked");
      if (state.experimentCompleted && s === 7) {
        btn.classList.add("done");
        if (s === step) btn.classList.add("completed-active");
      } else if (s === step) {
        btn.classList.add("active");
      } else if (s < state.maxUnlockedStep) {
        btn.classList.add("done");
      } else if (s > state.maxUnlockedStep) {
        btn.classList.add("locked");
      }
    });

    qs(".dock-pane").forEach((pane) => pane.classList.remove("active"));
    const activePane = $(`pane-${step}`);
    if (activePane) activePane.classList.add("active");

    $("instStepTag").textContent = `STEP ${step} OF 7`;
    $("instText").textContent = STEP_INSTRUCTIONS[step];
    updateHints();
    drawVfChart();
  }

  function unlockStep(nextStep) {
    if (nextStep > state.maxUnlockedStep) {
      state.maxUnlockedStep = nextStep;
    }
    goToStep(nextStep);
  }

  // ==========================
  // STEP 1: LOTO VERIFICATION
  // ==========================
  $("btnConfirmLoto").addEventListener("click", () => {
    const c1 = $("chkLoto1").checked;
    const c2 = $("chkLoto2").checked;
    const c3 = $("chkLoto3").checked;
    if (!c1 || !c2 || !c3) {
      setStatus("Check all 3 LOTO safety boxes first!", "error");
      logEvent("LOTO check incomplete — verify all 3 safety items.", "err");
      return;
    }
    if (state.mccbOn) {
      setStatus("MCCB must be OFF for LOTO!", "error");
      return;
    }
    state.lotoVerified = true;
    setStatus("LOTO Verified — Wiring Bench Unlocked", "ok");
    logEvent("Step 1 Complete: LOTO & 0 V DC Bus verified.", "ok");
    unlockStep(2);
  });

  // ==========================
  // STEP 2: INTERACTIVE WIRING
  // ==========================
  function hasWire(a, b) {
    return state.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
  }

  function renderWireChecklist() {
    const list = $("wireChecklist");
    list.innerHTML = "";
    REQUIRED_WIRES.forEach((req) => {
      const done = hasWire(req.a, req.b);
      const div = document.createElement("div");
      div.className = `wc-item ${done ? "connected" : ""}`;
      div.innerHTML = `<span>${req.label}</span><span>${done ? "✓ Wired" : "Pending"}</span>`;
      list.appendChild(div);
    });
  }

  function drawAllWires() {
    const svg = $("wireSvg");
    const stageRect = $("panelStage").getBoundingClientRect();
    svg.innerHTML = "";

    state.wires.forEach((w, idx) => {
      const elA = document.querySelector(`.term[data-term="${w.a}"]`);
      const elB = document.querySelector(`.term[data-term="${w.b}"]`);
      if (!elA || !elB) return;

      const rA = elA.getBoundingClientRect();
      const rB = elB.getBoundingClientRect();
      const x1 = rA.left + rA.width / 2 - stageRect.left;
      const y1 = rA.top + rA.height / 2 - stageRect.top;
      const x2 = rB.left + rB.width / 2 - stageRect.left;
      const y2 = rB.top + rB.height / 2 - stageRect.top;

      // Smooth industrial cable sag curve
      const midX = (x1 + x2) / 2;
      const sag = Math.min(75, Math.max(28, Math.abs(x2 - x1) * 0.16)) + (idx % 3) * 8;
      const midY = Math.max(y1, y2) + sag;

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`);
      path.setAttribute("stroke", w.color);
      path.setAttribute("class", "wire-path");
      if (w.dashed) path.setAttribute("stroke-dasharray", "8,5");

      const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
      title.textContent = `${w.label} (Click wire to disconnect)`;
      path.appendChild(title);

      path.addEventListener("click", () => {
        if (state.mccbOn) {
          setStatus("SAFETY BLOCK: Turn MCCB OFF before removing wires!", "error");
          logEvent("Blocked attempt to disconnect live wire while MCCB is ON.", "err");
          return;
        }
        state.wires = state.wires.filter((item) => item.id !== w.id);
        logEvent(`Disconnected wire: ${w.label}`, "info");
        renderWireChecklist();
        drawAllWires();
        updateHints();
      });

      svg.appendChild(path);
    });
  }

  function handleTerminalClick(termId) {
    if (state.currentStep < 2) {
      setStatus("Complete Step 1 (LOTO Check) before wiring!", "error");
      return;
    }
    if (state.mccbOn) {
      setStatus("SAFETY BLOCK: Turn MCCB OFF before touching terminals!", "error");
      logEvent("Safety interlock: MCCB must be OFF to modify wiring.", "err");
      return;
    }

    const clickedEl = document.querySelector(`.term[data-term="${termId}"]`);
    if (!state.selectedTerm) {
      state.selectedTerm = termId;
      clickedEl.classList.add("selected");
      setStatus(`Selected ${termId} — now click destination terminal`, "");
      updateHints();
      return;
    }

    const first = state.selectedTerm;
    qs(".term").forEach((t) => t.classList.remove("selected"));
    state.selectedTerm = null;

    if (first === termId) {
      setStatus("Selection cancelled", "");
      updateHints();
      return;
    }

    // Check hazardous cross-wiring (e.g., Mains L1/L2/L3 directly to VFD output U/V/W or PE)
    const isMains = (t) => t.startsWith("mccb_L");
    const isVfdOut = (t) => ["vfd_U", "vfd_V", "vfd_W"].includes(t);
    if ((isMains(first) && isVfdOut(termId)) || (isMains(termId) && isVfdOut(first))) {
      setStatus("HAZARD: Never connect 415 V mains to VFD output U/V/W!", "error");
      logEvent("HAZARD PREVENTED: AC Mains connected to IGBT output U/V/W would destroy VFD.", "err");
      updateHints();
      return;
    }

    const match = REQUIRED_WIRES.find(
      (req) => (req.a === first && req.b === termId) || (req.a === termId && req.b === first)
    );

    if (!match) {
      setStatus(`Incorrect terminal pair (${first} ↔ ${termId}). Check procedure!`, "error");
      logEvent(`Wrong connection attempt: ${first} ↔ ${termId}.`, "err");
      updateHints();
      return;
    }

    if (hasWire(match.a, match.b)) {
      setStatus("This connection is already wired!", "");
      updateHints();
      return;
    }

    state.wires.push({ ...match });
    logEvent(`Connected: ${match.label}`, "ok");
    setStatus(`Wired ${state.wires.length} / ${REQUIRED_WIRES.length} connections`, "ok");
    renderWireChecklist();
    drawAllWires();
    updateHints();

    // If fixing Phase Loss fault PF in Step 7
    if (state.activeFault === "PF" && match.id === "w_L2") {
      logEvent("Input phase L2/S reconnected safely! Now switch MCCB ON and press STOP/RST.", "ok");
      renderFaultDiagnostic();
    }
  }

  qs(".term").forEach((btn) => {
    btn.addEventListener("click", () => handleTerminalClick(btn.dataset.term));
  });

  $("btnAutoWire").addEventListener("click", () => {
    if (state.mccbOn) return;
    state.wires = REQUIRED_WIRES.map((w) => ({ ...w }));
    renderWireChecklist();
    drawAllWires();
    updateHints();
    setStatus("All 11 panel wires connected (Demo Mode). Click Verify Panel Wiring!", "ok");
    logEvent("Auto-Wire applied all 11 standard IEC power, PE, and control wires.", "info");
  });

  $("btnUndoWire").addEventListener("click", () => {
    if (state.mccbOn || state.wires.length === 0) return;
    const removed = state.wires.pop();
    logEvent(`Removed wire: ${removed.label}`, "info");
    renderWireChecklist();
    drawAllWires();
    updateHints();
  });

  $("btnClearWires").addEventListener("click", () => {
    if (state.mccbOn) return;
    state.wires = [];
    renderWireChecklist();
    drawAllWires();
    updateHints();
    logEvent("Cleared all panel wires.", "info");
  });

  $("btnVerifyWiring").addEventListener("click", () => {
    const missing = REQUIRED_WIRES.filter((req) => !hasWire(req.a, req.b));
    if (missing.length > 0) {
      setStatus(`${missing.length} wire(s) still missing! Next: ${missing[0].label}`, "error");
      logEvent(`Wiring verification failed: ${missing.length} connection(s) missing.`, "err");
      return;
    }
    state.wiringVerified = true;
    setStatus("All 11 Connections Verified! Proceed to DMM Pre-Check.", "ok");
    logEvent("Step 2 Complete: Power, PE, and Control wiring passed visual inspection.", "ok");
    unlockStep(3);
  });

  // ==========================
  // STEP 3: DIGITAL MULTIMETER
  // ==========================
  qs(".dial-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dmmMode = btn.dataset.dmm;
      qs(".dial-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      $("dmmModeLabel").textContent = `MODE: ${btn.textContent}`;
      $("dmmReading").textContent = state.dmmMode === "OFF" ? "----" : state.dmmMode === "OHM" ? "OL  MΩ" : "0.0 V~";
    });
  });

  function runDmmCheck(key, badgeId, readingText, logMsg) {
    if (state.dmmMode !== "OHM") {
      setStatus("Switch DMM dial to 'Ω / Continuity' mode first!", "error");
      return;
    }
    state.dmmChecks[key] = true;
    $("dmmReading").textContent = readingText;
    const badge = $(badgeId);
    badge.textContent = "PASS";
    badge.classList.add("pass");
    logEvent(logMsg, "ok");

    if (state.dmmChecks.pe && state.dmmChecks.iso && state.dmmChecks.wind) {
      $("btnCompleteDmm").disabled = false;
      setStatus("All 3 DMM Safety Checks Passed! Ready to Energize.", "ok");
    }
  }

  $("probePE").addEventListener("click", () =>
    runDmmCheck("pe", "badgePE", "0.2 Ω  ♪", "DMM Earth Continuity (VFD PE ↔ Motor PE): 0.2 Ω — PASS.")
  );
  $("probeIso").addEventListener("click", () =>
    runDmmCheck("iso", "badgeIso", "OL >20MΩ", "DMM Input–Output Isolation (R/L1 ↔ U/T1): >20 MΩ — PASS.")
  );
  $("probeWind").addEventListener("click", () =>
    runDmmCheck("wind", "badgeWind", "4.8 Ω BAL", "DMM Motor Winding Balance (U1–V1–W1): 4.8 Ω balanced — PASS.")
  );

  $("btnCompleteDmm").addEventListener("click", () => {
    logEvent("Step 3 Complete: Pre-power multimeter safety verification passed.", "ok");
    unlockStep(4);
  });

  // ==========================
  // STEP 4: POWER-UP & 415V CHECK
  // ==========================
  function toggleMccb() {
    if (state.currentStep < 4 && !state.mccbOn) {
      setStatus("Complete Steps 1–3 (LOTO, Wiring, DMM) before energizing!", "error");
      logEvent("Safety block: Cannot close MCCB before Step 4.", "err");
      return;
    }

    state.mccbOn = !state.mccbOn;
    const sw = $("btnMccbToggle");
    const lbl = $("mccbLabel");
    const loto = $("lotoTag");
    const qBtn = $("btnQuickMccb");

    if (state.mccbOn) {
      sw.classList.remove("off");
      sw.classList.add("on");
      lbl.textContent = "ON";
      loto.classList.add("hidden");
      qBtn.textContent = "⏻ Switch MCCB OFF";
      $("ledL1").classList.add("on-r");
      $("ledL2").classList.add("on-s");
      $("ledL3").classList.add("on-t");
      $("indPower").textContent = "SUPPLY: 415 V ON";
      $("indPower").className = "pill-ind live";
      $("btnMeasureVac").disabled = false;
      logEvent("3-Phase Main MCCB switched ON (415 V AC energized).", "info");

      // Check if L2/S wire is missing (e.g., Phase Loss fault)
      if (!hasWire("mccb_L2", "vfd_S")) {
        triggerFault("PF");
      }
    } else {
      sw.classList.remove("on");
      sw.classList.add("off");
      lbl.textContent = "OFF";
      loto.classList.remove("hidden");
      qBtn.textContent = "⚡ Switch MCCB ON";
      $("ledL1").classList.remove("on-r");
      $("ledL2").classList.remove("on-s");
      $("ledL3").classList.remove("on-t");
      $("indPower").textContent = "SUPPLY: OFF (0 V)";
      $("indPower").className = "pill-ind safe";
      state.driveRunning = false;
      state.extFwdOn = false;
      updateExtSwitchUI();
      logEvent("3-Phase Main MCCB switched OFF — DC bus discharging.", "info");
    }

    if (state.activeFault === "PF") renderFaultDiagnostic();
  }

  $("btnMccbToggle").addEventListener("click", toggleMccb);
  $("btnQuickMccb").addEventListener("click", toggleMccb);

  $("btnMeasureVac").addEventListener("click", () => {
    if (!state.mccbOn) {
      setStatus("Switch MCCB ON before measuring 415 V AC!", "error");
      return;
    }
    state.vacVerified = true;
    $("vacResult").textContent = "✓ L1–L2: 415.2 V  |  L2–L3: 414.9 V  |  L3–L1: 415.1 V (PASS)";
    $("btnCompletePower").disabled = false;
    setStatus("Balanced 415 V AC & 585 V DC Bus verified!", "ok");
    logEvent("Incoming 3-phase supply verified at 415 V AC; VFD display ready.", "ok");
  });

  $("btnCompletePower").addEventListener("click", () => {
    logEvent("Step 4 Complete: Panel energized safely.", "ok");
    unlockStep(5);
  });

  // ==========================
  // STEP 5: PARAMETERIZATION
  // ==========================
  function renderParamTable() {
    const wrap = $("paramTable");
    wrap.innerHTML = "";
    PARAM_META.forEach((meta) => {
      const row = document.createElement("div");
      row.className = "param-row";
      let inputHtml = "";
      if (meta.type === "select") {
        const opts = Object.entries(meta.options)
          .map(([k, v]) => `<option value="${k}" ${String(state.params[meta.code]) === k ? "selected" : ""}>${v}</option>`)
          .join("");
        inputHtml = `<select data-pcode="${meta.code}">${opts}</select>`;
      } else {
        inputHtml = `<input type="number" data-pcode="${meta.code}" value="${state.params[meta.code]}" min="${meta.min}" max="${meta.max}" step="${meta.step}">`;
      }
      row.innerHTML = `<span class="param-code">${meta.code}</span><span>${meta.name}</span>${inputHtml}`;
      wrap.appendChild(row);
    });

    wrap.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("change", (e) => {
        const code = e.target.dataset.pcode;
        const meta = PARAM_META.find((m) => m.code === code);
        state.params[code] = meta.type === "number" ? parseFloat(e.target.value) : e.target.value;
        logEvent(`Parameter ${code} updated to ${state.params[code]}`, "info");
        updateVfdDisplay();
      });
    });
  }

  $("btnLoadDefaults").addEventListener("click", () => {
    PARAM_META.forEach((m) => { state.params[m.code] = m.target; });
    renderParamTable();
    setStatus("Motor nameplate & safe ramp values loaded — click Save & Verify!", "ok");
    logEvent("Loaded motor nameplate defaults (415V, 50Hz, 7.5A, 1440 RPM, 5.0s ramp).", "info");
  });

  $("btnSaveParams").addEventListener("click", () => {
    const v = Number(state.params["P1.01"]);
    const f = Number(state.params["P1.02"]);
    const a = Number(state.params["P1.03"]);
    const acc = Number(state.params["P2.01"]);
    const dec = Number(state.params["P2.02"]);

    if (v !== 415 || f !== 50 || Math.abs(a - 7.5) > 0.2) {
      setStatus("Check Motor Nameplate: P1.01=415 V, P1.02=50 Hz, P1.03=7.5 A!", "error");
      logEvent("Parameter validation failed: mismatch with motor nameplate.", "err");
      return;
    }
    if (acc < 3.0 || dec < 3.0) {
      setStatus("Warning: Set Accel (P2.01) & Decel (P2.02) ≥ 3.0 s to avoid OC1/OU2 trips!", "error");
      return;
    }
    state.paramsSaved = true;
    state.keypadMode = "MONITOR";
    setStatus("VFD Parameters Saved to EEPROM! Ready for No-Load Run.", "ok");
    logEvent("Step 5 Complete: VFD parameters verified & stored.", "ok");
    unlockStep(6);
  });

  // ==========================
  // VFD KEYPAD & EXTERNAL CONTROLS
  // ==========================
  function updateExtSwitchUI() {
    const sw = $("extFwdSwitch");
    sw.textContent = state.extFwdOn ? "FWD ON" : "OFF";
    sw.className = `ext-switch ${state.extFwdOn ? "on" : "off"}`;
  }

  function startDrive(source) {
    if (!state.mccbOn || state.dcBusV < 500) {
      setStatus("VFD is not energized! Close MCCB first.", "error");
      return;
    }
    if (state.currentStep < 6) {
      setStatus("Complete Step 5 (Parameterization) before running the motor!", "error");
      return;
    }
    if (state.activeFault) {
      setStatus(`Cannot start: Active Fault ${state.activeFault}! Fix cause & press STOP/RST.`, "error");
      return;
    }
    if (state.estopPressed) {
      triggerFault("EF0");
      return;
    }
    const cmdSrc = String(state.params["P0.01"]);
    if (source === "KEYPAD" && cmdSrc === "1") {
      logEvent("Note: P0.01=1 (External DI1). Starting via panel FWD switch.", "info");
    }
    state.driveRunning = true;
    state.extFwdOn = true;
    updateExtSwitchUI();
    if (state.potFreqRef === 0 && String(state.params["P0.02"]) === "1") {
      state.potFreqRef = 20;
      $("speedPot").value = "20";
      updatePotLabels();
    }
    logEvent("Drive RUN command active — motor accelerating smoothly.", "ok");
  }

  function stopOrResetDrive() {
    if (state.activeFault) {
      attemptFaultReset();
      return;
    }
    state.driveRunning = false;
    state.extFwdOn = false;
    updateExtSwitchUI();
    logEvent("Drive STOP command issued — motor decelerating.", "info");
  }

  $("kpRun").addEventListener("click", () => startDrive("KEYPAD"));
  $("kpStop").addEventListener("click", stopOrResetDrive);
  $("btnQuickRun").addEventListener("click", () => startDrive("EXT"));
  $("btnQuickStop").addEventListener("click", stopOrResetDrive);

  $("extFwdSwitch").addEventListener("click", () => {
    if (state.extFwdOn) stopOrResetDrive();
    else startDrive("EXT");
  });

  $("kpPrg").addEventListener("click", () => {
    if (!state.mccbOn) return;
    if (state.keypadMode === "MONITOR") {
      state.keypadMode = "PRG_CODE";
      logEvent(`VFD Keypad entered Program Mode (${PARAM_META[state.keypadParamIdx].code}).`, "info");
    } else if (state.keypadMode === "PRG_CODE") {
      state.keypadMode = "PRG_VAL";
    } else {
      state.keypadMode = "MONITOR";
    }
    updateVfdDisplay();
  });

  $("kpUp").addEventListener("click", () => {
    if (!state.mccbOn) return;
    if (state.keypadMode === "PRG_CODE") {
      state.keypadParamIdx = (state.keypadParamIdx + 1) % PARAM_META.length;
    } else if (state.keypadMode === "PRG_VAL") {
      adjustKeypadParam(1);
    } else {
      state.keypadFreqRef = Math.min(50, state.keypadFreqRef + 5);
    }
    updateVfdDisplay();
  });

  $("kpDown").addEventListener("click", () => {
    if (!state.mccbOn) return;
    if (state.keypadMode === "PRG_CODE") {
      state.keypadParamIdx = (state.keypadParamIdx - 1 + PARAM_META.length) % PARAM_META.length;
    } else if (state.keypadMode === "PRG_VAL") {
      adjustKeypadParam(-1);
    } else {
      state.keypadFreqRef = Math.max(0, state.keypadFreqRef - 5);
    }
    updateVfdDisplay();
  });

  $("kpSet").addEventListener("click", () => {
    if (!state.mccbOn) return;
    if (state.keypadMode === "PRG_CODE") {
      state.keypadMode = "PRG_VAL";
    } else if (state.keypadMode === "PRG_VAL") {
      state.keypadMode = "PRG_CODE";
      logEvent(`Saved ${PARAM_META[state.keypadParamIdx].code} = ${state.params[PARAM_META[state.keypadParamIdx].code]}`, "ok");
    }
    updateVfdDisplay();
  });

  function adjustKeypadParam(dir) {
    const meta = PARAM_META[state.keypadParamIdx];
    if (meta.type === "select") {
      state.params[meta.code] = state.params[meta.code] === "1" ? "0" : "1";
    } else {
      const next = Number(state.params[meta.code]) + dir * meta.step;
      state.params[meta.code] = Math.min(meta.max, Math.max(meta.min, Number(next.toFixed(1))));
    }
    renderParamTable();
  }

  function updatePotLabels() {
    $("potFreqLabel").textContent = `${state.potFreqRef.toFixed(1)} Hz`;
    $("potVoltLabel").textContent = `${((state.potFreqRef / 50) * 10).toFixed(1)} V`;
  }

  $("speedPot").addEventListener("input", (e) => {
    state.potFreqRef = parseFloat(e.target.value);
    updatePotLabels();
  });

  $("btnEstop").addEventListener("click", () => {
    state.estopPressed = !state.estopPressed;
    const btn = $("btnEstop");
    if (state.estopPressed) {
      btn.classList.remove("released");
      btn.classList.add("pressed");
      $("estopState").textContent = "LATCHED";
      if (state.mccbOn) triggerFault("EF0");
      logEvent("Emergency Stop pressed! Interlock circuit opened.", "err");
    } else {
      btn.classList.remove("pressed");
      btn.classList.add("released");
      $("estopState").textContent = "NORMAL";
      logEvent("Emergency Stop twisted & released (NC contact restored).", "ok");
      if (state.activeFault === "EF0") renderFaultDiagnostic();
    }
  });

  // ==========================
  // STEP 6: OBSERVATIONS & CHART
  // ==========================
  function getTargetFreq() {
    if (!state.driveRunning || state.activeFault || !state.mccbOn) return 0;
    return String(state.params["P0.02"]) === "1" ? state.potFreqRef : state.keypadFreqRef;
  }

  function computeTelemetry(freq) {
    const baseV = Number(state.params["P1.01"]) || 415;
    const baseF = Number(state.params["P1.02"]) || 50;
    const ratedRpm = Number(state.params["P1.04"]) || 1440;
    const vOut = freq <= 0.05 ? 0 : Math.min(baseV, (baseV / baseF) * freq);
    const rpm = Math.round((ratedRpm / baseF) * freq);
    const curr = freq <= 0.05 ? 0 : Number((1.65 + (freq / baseF) * 4.85).toFixed(2));
    return { vOut, rpm, curr };
  }

  $("btnRecordRow").addEventListener("click", () => {
    if (!state.driveRunning || state.actualFreq < 1) {
      setStatus("Start the motor and set Speed Pot > 5 Hz to record a reading!", "error");
      return;
    }
    const f = Number(state.actualFreq.toFixed(1));
    const { vOut, rpm, curr } = computeTelemetry(f);
    const vf = (vOut / f).toFixed(2);
    state.observations.push({ f, vOut: vOut.toFixed(1), vf, rpm, curr: curr.toFixed(2) });
    renderObsTable();
    drawVfChart();
    logEvent(`Recorded reading: ${f} Hz | ${vOut.toFixed(1)} V | ${rpm} RPM | ${curr.toFixed(2)} A`, "ok");
  });

  function renderObsTable() {
    const tbody = $("obsBody");
    if (state.observations.length === 0) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Run motor and click "+ Record Reading"</td></tr>`;
      return;
    }
    tbody.innerHTML = state.observations
      .map((r) => `<tr><td>${r.f}</td><td>${r.vOut}</td><td>${r.vf}</td><td>${r.rpm}</td><td>${r.curr}</td></tr>`)
      .join("");
  }

  $("btnExportCsv").addEventListener("click", () => {
    if (state.observations.length === 0) {
      setStatus("Record at least 1 reading before exporting CSV.", "error");
      return;
    }
    const rows = ["Frequency (Hz),Output Voltage (V),V/f Ratio (V/Hz),Motor Speed (RPM),Motor Current (A)"];
    state.observations.forEach((r) => rows.push(`${r.f},${r.vOut},${r.vf},${r.rpm},${r.curr}`));
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vfd_vf_observations.csv";
    a.click();
    URL.revokeObjectURL(url);
    logEvent("Exported observation table as vfd_vf_observations.csv.", "ok");
  });

  $("btnGoTroubleshoot").addEventListener("click", () => {
    logEvent("Step 6 Complete: Proceeding to Industrial Fault Troubleshooting Lab.", "ok");
    unlockStep(7);
  });

  function drawVfChart() {
    const canvas = $("vfCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background & Grid
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let x = 40; x <= W - 15; x += 55) {
      ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, H - 24); ctx.stroke();
    }
    for (let y = 18; y <= H - 24; y += 26) {
      ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 15, y); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(40, 12); ctx.lineTo(40, H - 24); ctx.lineTo(W - 15, H - 24);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px Segoe UI, sans-serif";
    ctx.fillText("415V", 6, 20);
    ctx.fillText("200V", 6, 72);
    ctx.fillText("0V", 18, H - 24);
    ctx.fillText("0 Hz", 38, H - 8);
    ctx.fillText("25 Hz", 165, H - 8);
    ctx.fillText("50 Hz", W - 44, H - 8);

    const mapX = (f) => 40 + (f / 50) * (W - 60);
    const mapY = (v) => (H - 24) - (v / 450) * (H - 40);

    // Ideal V/f Line
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(0));
    ctx.lineTo(mapX(50), mapY(415));
    ctx.stroke();

    // Recorded Observation Dots
    ctx.fillStyle = "#22c55e";
    state.observations.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(mapX(pt.f), mapY(Number(pt.vOut)), 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Live Operating Point
    const { vOut } = computeTelemetry(state.actualFreq);
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(mapX(state.actualFreq), mapY(vOut), 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // ==========================
  // STEP 7: FAULT TROUBLESHOOTING
  // ==========================
  const FAULT_INFO = {
    OC1: {
      title: "Fault OC1 — Overcurrent During Acceleration",
      symptom: "Motor tripped immediately during ramp-up. Cause: Acceleration Time (P2.01) was set too fast (0.5 s) for load inertia.",
      fixHint: "Increase P2.01 (Accel Time) to ≥ 5.0 s below, then click STOP/RST on the VFD keypad.",
    },
    OU2: {
      title: "Fault OU2 — DC Bus Overvoltage During Deceleration",
      symptom: "DC Bus spiked to 795 V DC while stopping! Cause: Deceleration Time (P2.02) is too short (0.5 s), causing regenerative energy surge.",
      fixHint: "Increase P2.02 (Decel Time) to ≥ 5.0 s below, then click STOP/RST on the VFD keypad.",
    },
    EF0: {
      title: "Fault EF0 — External Fault / E-Stop Interlock Open",
      symptom: "External safety loop opened (E-Stop mushroom button is latched). Drive output inhibited.",
      fixHint: "Click the red E-STOP button on the External Operator Station to twist & release it, then click STOP/RST on the VFD.",
    },
    PF: {
      title: "Fault PF — Input Phase Loss (Open L2/S Conductor)",
      symptom: "Incoming Phase L2 (Yellow wire) disconnected from VFD terminal S/L2. Rectifier imbalance detected.",
      fixHint: "SAFETY FIRST: 1) Turn MCCB OFF. 2) Reconnect MCCB L2 → VFD S/L2. 3) Turn MCCB ON. 4) Press STOP/RST on the VFD.",
    },
  };

  function triggerFault(code) {
    state.activeFault = code;
    state.driveRunning = false;
    state.extFwdOn = false;
    updateExtSwitchUI();

    if (code === "OC1") {
      state.params["P2.01"] = 0.5;
      renderParamTable();
    } else if (code === "OU2") {
      state.params["P2.02"] = 0.5;
      state.dcBusV = 795;
      renderParamTable();
    } else if (code === "EF0") {
      state.estopPressed = true;
      $("btnEstop").classList.remove("released");
      $("btnEstop").classList.add("pressed");
      $("estopState").textContent = "LATCHED";
    } else if (code === "PF") {
      state.wires = state.wires.filter((w) => w.id !== "w_L2");
      renderWireChecklist();
      drawAllWires();
    }

    qs(".fault-card").forEach((c) => c.classList.remove("active"));
    const card = $(`fc-${code}`);
    if (card) card.classList.add("active");

    setStatus(`FAULT TRIPPED: ${code} — Diagnose & Fix!`, "error");
    logEvent(`FAULT INJECTED: ${FAULT_INFO[code].title}`, "err");
    renderFaultDiagnostic();
    updateVfdDisplay();
  }

  function renderFaultDiagnostic() {
    const code = state.activeFault;
    const ctrl = $("diagControls");
    ctrl.innerHTML = "";
    if (!code) {
      $("diagTitle").textContent = "No Active Fault — System Healthy";
      $("diagBody").textContent = "Select another unsolved fault scenario above to continue troubleshooting practice.";
      return;
    }

    const info = FAULT_INFO[code];
    $("diagTitle").textContent = info.title;
    $("diagBody").innerHTML = `<strong>Symptom:</strong> ${info.symptom}<br><br><strong>Action:</strong> ${info.fixHint}`;

    if (code === "OC1") {
      ctrl.innerHTML = `
        <label style="font-size:12px;font-weight:700;">Adjust P2.01 (Accel Time, s):
          <input type="number" id="fixP201" value="${state.params["P2.01"]}" min="0.5" max="20" step="0.5" style="width:70px;margin-left:6px;padding:3px;">
        </label>
        <button class="btn btn-primary btn-sm" id="btnApplyP201">Save P2.01 &amp; Press VFD STOP/RST</button>
      `;
      $("btnApplyP201").addEventListener("click", () => {
        state.params["P2.01"] = parseFloat($("fixP201").value);
        renderParamTable();
        logEvent(`Updated P2.01 to ${state.params["P2.01"]} s.`, "info");
        attemptFaultReset();
      });
    } else if (code === "OU2") {
      ctrl.innerHTML = `
        <label style="font-size:12px;font-weight:700;">Adjust P2.02 (Decel Time, s):
          <input type="number" id="fixP202" value="${state.params["P2.02"]}" min="0.5" max="20" step="0.5" style="width:70px;margin-left:6px;padding:3px;">
        </label>
        <button class="btn btn-primary btn-sm" id="btnApplyP202">Save P2.02 &amp; Press VFD STOP/RST</button>
      `;
      $("btnApplyP202").addEventListener("click", () => {
        state.params["P2.02"] = parseFloat($("fixP202").value);
        renderParamTable();
        logEvent(`Updated P2.02 to ${state.params["P2.02"]} s.`, "info");
        attemptFaultReset();
      });
    } else if (code === "EF0") {
      const statusTxt = state.estopPressed ? "E-Stop is still LATCHED — click red E-STOP button on panel." : "✓ E-Stop released! Click Reset Fault below (or VFD STOP/RST).";
      ctrl.innerHTML = `
        <div style="font-size:11.5px;font-weight:700;color:${state.estopPressed ? "#b91c1c" : "#15803d"};">${statusTxt}</div>
        <button class="btn btn-primary btn-sm" id="btnResetEf0" ${state.estopPressed ? "disabled" : ""}>Reset Fault (STOP/RST)</button>
      `;
      $("btnResetEf0").addEventListener("click", attemptFaultReset);
    } else if (code === "PF") {
      const l2Wired = hasWire("mccb_L2", "vfd_S");
      let stepNote = "";
      if (!l2Wired && state.mccbOn) stepNote = "1. Turn Main MCCB OFF first (never wire live!).";
      else if (!l2Wired && !state.mccbOn) stepNote = "2. MCCB is OFF! Reconnect MCCB L2 → VFD S/L2 (click terminals or button below).";
      else if (l2Wired && !state.mccbOn) stepNote = "3. Phase L2 reconnected! Now switch Main MCCB ON.";
      else stepNote = "✓ Phase L2 restored & MCCB ON! Click Reset Fault (STOP/RST).";

      ctrl.innerHTML = `
        <div style="font-size:11.5px;font-weight:700;color:#1e293b;">${stepNote}</div>
        ${!l2Wired && !state.mccbOn ? `<button class="btn btn-secondary btn-sm" id="btnFixL2">🔧 Reconnect L2 → S/L2 Wire</button>` : ""}
        <button class="btn btn-primary btn-sm" id="btnResetPf" ${!(l2Wired && state.mccbOn) ? "disabled" : ""}>Reset Fault (STOP/RST)</button>
      `;
      const fixBtn = $("btnFixL2");
      if (fixBtn) {
        fixBtn.addEventListener("click", () => {
          const req = REQUIRED_WIRES.find((w) => w.id === "w_L2");
          state.wires.push({ ...req });
          renderWireChecklist();
          drawAllWires();
          logEvent("Reconnected Yellow L2 → S/L2 input phase wire safely.", "ok");
          renderFaultDiagnostic();
        });
      }
      $("btnResetPf").addEventListener("click", attemptFaultReset);
    }
  }

  function attemptFaultReset() {
    const code = state.activeFault;
    if (!code) return;

    if (code === "OC1" && Number(state.params["P2.01"]) < 5.0) {
      setStatus("Reset Rejected: P2.01 is still < 5.0 s! Increase Accel Time first.", "error");
      return;
    }
    if (code === "OU2" && Number(state.params["P2.02"]) < 5.0) {
      setStatus("Reset Rejected: P2.02 is still < 5.0 s! Increase Decel Time first.", "error");
      return;
    }
    if (code === "EF0" && state.estopPressed) {
      setStatus("Reset Rejected: E-Stop is still latched! Release E-Stop first.", "error");
      return;
    }
    if (code === "PF" && (!hasWire("mccb_L2", "vfd_S") || !state.mccbOn)) {
      setStatus("Reset Rejected: Reconnect L2→S/L2 with MCCB OFF, then switch MCCB ON!", "error");
      return;
    }

    // Success!
    state.solvedFaults.add(code);
    state.activeFault = null;
    if (state.dcBusV > 620) state.dcBusV = 585;

    const card = $(`fc-${code}`);
    if (card) {
      card.classList.remove("active");
      card.classList.add("solved");
    }
    const fs = $(`fs-${code}`);
    if (fs) fs.textContent = "RESOLVED ✓";

    $("faultScore").textContent = `${state.solvedFaults.size} / 4`;
    setStatus(`Fault ${code} Cleared & Verified! Drive Ready.`, "ok");
    logEvent(`Fault ${code} successfully diagnosed, repaired, and reset!`, "ok");

    if (state.solvedFaults.size === 4) {
      state.experimentCompleted = true;
      const step7Btn = document.querySelector('.step-pill[data-step="7"]');
      if (step7Btn) {
        step7Btn.classList.remove("active", "locked");
        step7Btn.classList.add("done", "completed-active");
        const numEl = step7Btn.querySelector(".step-num");
        if (numEl) numEl.textContent = "✓";
      }
      const scoreBar = document.querySelector(".score-bar");
      if (scoreBar) scoreBar.classList.add("all-done");
      setStatus("✓ ALL 4 INDUSTRIAL FAULTS RESOLVED! Experiment Complete!", "ok");
      logEvent("CONGRATULATIONS: All 7 Virtual Lab steps & 4 fault scenarios completed!", "ok");
    }

    renderFaultDiagnostic();
    updateVfdDisplay();
  }

  qs(".fault-card").forEach((card) => {
    card.addEventListener("click", () => triggerFault(card.dataset.fault));
  });

  // ==========================
  // GUIDED HINTS HIGHLIGHTER
  // ==========================
  function updateHints() {
    qs(".term").forEach((t) => t.classList.remove("hint-pulse"));
    if (!state.hintsEnabled) return;

    if (state.currentStep === 2) {
      if (state.selectedTerm) {
        const match = REQUIRED_WIRES.find(
          (w) => (w.a === state.selectedTerm || w.b === state.selectedTerm) && !hasWire(w.a, w.b)
        );
        if (match) {
          const other = match.a === state.selectedTerm ? match.b : match.a;
          const el = document.querySelector(`.term[data-term="${other}"]`);
          if (el) el.classList.add("hint-pulse");
        }
      } else {
        const nextMissing = REQUIRED_WIRES.find((w) => !hasWire(w.a, w.b));
        if (nextMissing) {
          const elA = document.querySelector(`.term[data-term="${nextMissing.a}"]`);
          if (elA) elA.classList.add("hint-pulse");
        }
      }
    }
  }

  $("toggleHints").addEventListener("change", (e) => {
    state.hintsEnabled = e.target.checked;
    updateHints();
  });

  // ==========================
  // VFD DISPLAY & PHYSICS LOOP
  // ==========================
  function updateVfdDisplay() {
    const digits = $("vfdDigits");
    const unit = $("vfdUnit");
    const pwrLed = $("vLedPwr");
    const runLed = $("vLedRun");
    const fwdLed = $("vLedFwd");
    const remLed = $("vLedRem");
    const fltLed = $("vLedFault");

    const powered = state.mccbOn && state.dcBusV > 120;
    pwrLed.classList.toggle("on", powered);
    runLed.classList.toggle("on", powered && state.driveRunning);
    fwdLed.classList.toggle("on", powered && state.driveRunning);
    remLed.classList.toggle("on", powered && String(state.params["P0.01"]) === "1");
    fltLed.classList.toggle("on", powered && Boolean(state.activeFault));

    digits.classList.remove("lit", "fault-blink");

    if (!powered) {
      digits.textContent = "OFF";
      unit.textContent = "NO POWER";
      return;
    }

    digits.classList.add("lit");

    if (state.activeFault) {
      digits.textContent = state.activeFault;
      digits.classList.add("fault-blink");
      unit.textContent = "FAULT TRIP — PRESS STOP/RST";
      return;
    }

    if (state.keypadMode === "PRG_CODE") {
      const meta = PARAM_META[state.keypadParamIdx];
      digits.textContent = meta.code;
      unit.textContent = meta.name.toUpperCase();
      return;
    }

    if (state.keypadMode === "PRG_VAL") {
      const meta = PARAM_META[state.keypadParamIdx];
      digits.textContent = String(state.params[meta.code]);
      unit.textContent = `EDIT ${meta.code} · PRESS SET`;
      return;
    }

    if (!state.driveRunning && state.actualFreq < 0.1) {
      digits.textContent = "rdy";
      unit.textContent = "READY · 0.0 Hz";
    } else {
      digits.textContent = `${state.actualFreq.toFixed(1)}`;
      unit.textContent = "OUTPUT FREQ (Hz)";
    }
  }

  let lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.1, (now - lastTs) / 1000);
    lastTs = now;

    // 1. DC Bus Charging / Discharging
    if (state.mccbOn && state.activeFault !== "OU2") {
      state.dcBusV += (585 - state.dcBusV) * Math.min(1, dt * 3.5);
    } else if (!state.mccbOn) {
      state.dcBusV = Math.max(0, state.dcBusV - 240 * dt);
    }

    const dcRounded = Math.round(state.dcBusV);
    $("dcBusText").textContent = dcRounded > 50 ? `DC Bus: ${dcRounded} V DC (Live)` : `DC Bus: ${dcRounded} V (Safe)`;
    $("dcBusDot").classList.toggle("charged", dcRounded > 50);
    $("indDcBus").textContent = `DC BUS: ${dcRounded} V`;
    $("indDcBus").className = `pill-ind ${dcRounded > 650 ? "live" : dcRounded > 50 ? "warn" : "safe"}`;

    // 2. Frequency Ramp (Accel / Decel Physics)
    const targetF = getTargetFreq();
    const accRate = 50 / Math.max(0.5, Number(state.params["P2.01"]) || 5.0);
    const decRate = 50 / Math.max(0.5, Number(state.params["P2.02"]) || 5.0);

    if (state.actualFreq < targetF) {
      state.actualFreq = Math.min(targetF, state.actualFreq + accRate * dt);
    } else if (state.actualFreq > targetF) {
      state.actualFreq = Math.max(targetF, state.actualFreq - decRate * dt);
    }

    // 3. Motor Shaft Rotation & Telemetry
    const { vOut, rpm, curr } = computeTelemetry(state.actualFreq);
    if (rpm > 0) {
      state.motorAngle = (state.motorAngle + (rpm / 60) * 140 * dt) % 360;
      $("motorFan").style.transform = `rotate(${state.motorAngle}deg)`;
    }

    $("motorRpm").textContent = `${rpm} RPM`;
    $("motorVolts").textContent = `${Math.round(vOut)} V`;
    $("motorAmps").textContent = `${curr.toFixed(1)} A`;
    $("indMotor").textContent = rpm > 0 ? `MOTOR: ${rpm} RPM` : "MOTOR: STOPPED";
    $("indMotor").className = `pill-ind ${rpm > 0 ? "run" : ""}`;

    updateVfdDisplay();
    if (state.currentStep === 6) drawVfChart();

    requestAnimationFrame(tick);
  }

  // ==========================
  // STEPPER CLICKS, CLEAR LOG & RESTART
  // ==========================
  qs(".step-pill").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(Number(btn.dataset.step)));
  });

  $("btnClearLog").addEventListener("click", () => { $("logFeed").innerHTML = ""; });
  $("btnResetLab").addEventListener("click", () => window.location.reload());

  window.addEventListener("resize", drawAllWires);

  // ==========================
  // INITIALIZE
  // ==========================
  renderWireChecklist();
  renderParamTable();
  updatePotLabels();
  goToStep(1);
  logEvent("Virtual Lab initialized. Start with Step 1: LOTO Safety Verification.", "info");
  requestAnimationFrame(tick);
})();
