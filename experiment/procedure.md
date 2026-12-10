### Procedure

Follow these seven laboratory steps in sequence. The interactive simulation enforces the same safety and workflow order used in an industrial electrical lab.

1. **Step 1 — Safety Lockout & Zero-Energy Verification (LOTO):**
   - Confirm that the 3-Phase Main MCCB / Isolator is in the **OFF** position.
   - Verify that the VFD DC Bus discharge indicator is dark (`0 V DC`) and apply the LOTO safety check before handling any panel conductors.

2. **Step 2 — Power, Earthing, and Control Circuit Wiring:**
   - **Input Power:** Connect 3-phase MCCB output terminals `L1 (R)`, `L2 (S)`, and `L3 (T)` to VFD input terminals `R/L1`, `S/L2`, and `T/L3`.
   - **Motor Power:** Connect VFD output terminals `U/T1`, `V/T2`, and `W/T3` to 3-phase induction motor terminals `U1`, `V1`, and `W1`.
   - **Protective Earth:** Connect the panel `PE` earth terminal to both the VFD `PE` and motor frame `PE`.
   - **Control Wiring:** Wire the external Start/FWD switch between `COM` and `DI1`, and connect the 10 kΩ speed potentiometer wiper to `AI1` (with `+10V` and `GND` reference).
   - Click **Verify Wiring** to inspect for missing wires or hazardous cross-connections.

3. **Step 3 — Pre-Power Continuity & Isolation Testing (Digital Multimeter):**
   - Set the Digital Multimeter (DMM) to **Continuity / Resistance (Ω)** mode.
   - Measure Protective Earth continuity (`VFD PE` to `Motor PE`) and verify low resistance (`< 1 Ω`).
   - Measure input-to-output isolation (`R/L1` to `U/T1`) and confirm open circuit (`OL / > 10 MΩ`) with no short circuits.
   - Check motor stator winding balance across `U1–V1`, `V1–W1`, and `W1–U1` (`~4.8 Ω` balanced).

4. **Step 4 — Panel Energization & Incoming Voltage Verification:**
   - Close the 3-Phase Main MCCB switch to **ON**.
   - Switch the DMM to **AC Volts (V~)** and verify balanced 3-phase line-to-line voltage (`415 V AC`) across `L1–L2`, `L2–L3`, and `L3–L1`.
   - Observe the VFD DC Bus charging smoothly to `~585 V DC` and the 7-segment display showing `rdy` (`0.0 Hz`).

5. **Step 5 — VFD Motor Nameplate & Ramp Parameterization:**
   - Press `PRG/MODE` on the VFD keypad (or use the interactive Parameter Editor) to configure:
     - `P0.01` (Run Command): `1` (External Terminal `DI1`) or `0` (Keypad)
     - `P0.02` (Frequency Reference): `1` (Analog Potentiometer `AI1`)
     - `P1.01` (Motor Rated Voltage): `415 V`
     - `P1.02` (Motor Rated Frequency): `50.0 Hz`
     - `P1.03` (Motor Rated Current): `7.5 A`
     - `P1.04` (Motor Rated Speed): `1440 RPM`
     - `P2.01` (Acceleration Time): `5.0 s`
     - `P2.02` (Deceleration Time): `5.0 s`
   - Click **Save & Verify Parameters** to commit settings to VFD EEPROM.

6. **Step 6 — No-Load Motor Run Test & V/f Telemetry Recording:**
   - Start the drive (`RUN` / External `FWD` switch) and vary the speed potentiometer from `10 Hz` to `50 Hz` in steps of `10 Hz`.
   - Observe the motor shaft rotation, VFD output frequency, output voltage, motor RPM, and stator current on the live telemetry graph.
   - Click **Record Reading** at multiple frequency points to populate the observation table and verify the constant `V/f ≈ 8.3 V/Hz` ratio.

7. **Step 7 — Industrial Fault Injection & Troubleshooting:**
   - Select each of the four industrial fault scenarios (`OC1` Overcurrent, `OU2` Overvoltage, `EF0` External Fault, and `PF` Input Phase Loss).
   - Read the VFD fault code and live diagnostic symptoms, apply the correct physical or parameter fix (e.g., adjusting `P2.01`/`P2.02`, restoring open wiring with MCCB OFF, or releasing E-Stop), press **STOP/RESET**, and verify normal motor operation.
