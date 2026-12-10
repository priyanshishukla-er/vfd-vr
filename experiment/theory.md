### Introduction

A **Variable Frequency Drive (VFD)**—also known as an Adjustable Frequency Drive (AFD) or AC Inverter—is a power electronic motor controller that regulates the speed and torque of a 3-phase AC induction motor by varying the supply frequency ($f$) and voltage ($V$) delivered to the stator windings.

The synchronous speed ($N_s$) of an AC induction motor is governed by:

$$N_s = \frac{120 \cdot f}{P}$$

where $f$ is the output frequency in Hertz (Hz) and $P$ is the number of stator poles. For a standard 4-pole induction motor operating at $50\text{ Hz}$, $N_s = 1500\text{ RPM}$ (with a typical full-load rated speed of $1440\text{ RPM}$ due to slip).

### Internal Power Architecture of a VFD

An industrial PWM VFD consists of three primary stages:

1. **Rectifier Stage (AC to DC):** A 3-phase full-wave diode bridge converts incoming 415 V AC (50 Hz) line power (`R/L1`, `S/L2`, `T/L3`) into pulsating DC.
2. **DC Bus (Intermediate Filter):** Large electrolytic capacitors smooth the rectified DC to a nominal bus voltage of $V_{DC} \approx 1.35 \times V_{LL} \approx 560\text{–}585\text{ V DC}$. Always verify DC bus discharge before touching power terminals.
3. **Inverter Stage (DC to Variable AC):** Six Insulated Gate Bipolar Transistors (IGBTs) switch rapidly using Pulse Width Modulation (PWM) to synthesize a variable-frequency, variable-voltage 3-phase output (`U/T1`, `V/T2`, `W/T3`).

![Industrial VFD Panel Wiring Schematic](images/vfd-panel-diagram.svg)

### Constant Volts-per-Hertz (V/f) Control

To maintain constant air-gap magnetic flux ($\Phi \propto V / f$) and avoid magnetic core saturation or torque loss, the VFD keeps the $V/f$ ratio constant up to the base frequency ($50\text{ Hz}$):

$$\frac{V}{f} = \frac{415\text{ V}}{50\text{ Hz}} = 8.3\text{ V/Hz}$$

### Panel Wiring Best Practices

- **Power Circuit:** Connect 3-phase supply through an appropriately rated MCCB/Isolator to VFD input terminals `R/L1`, `S/L2`, `T/L3`. Connect VFD output `U/T1`, `V/T2`, `W/T3` directly to motor terminals `U1`, `V1`, `W1`. Never connect AC mains to output terminals `U/V/W`—this destroys the IGBT inverter bridge.
- **Protective Earthing (PE):** Bond the panel earth bar, VFD chassis `PE`, and motor frame `PE` solidly to prevent shock hazards and reduce EMI/common-mode noise.
- **Control Circuit:** Route low-voltage control cables (`DI1`, `COM`, `+10V`, `AI1`, `GND`) separately from high-voltage power cables to prevent electromagnetic interference.

### Key VFD Parameters & Common Industrial Fault Codes

| Parameter / Fault | Description | Typical Value / Corrective Action |
| :--- | :--- | :--- |
| `P0.01` | Run Command Source | `0` = Keypad, `1` = External Terminal (`DI1`) |
| `P0.02` | Frequency Reference Source | `0` = Keypad, `1` = Analog Potentiometer (`AI1`) |
| `P1.01` – `P1.04` | Motor Nameplate (V, Hz, A, RPM) | `415 V`, `50 Hz`, `7.5 A`, `1440 RPM` |
| `P2.01` / `P2.02` | Acceleration / Deceleration Time | `5.0 s` (increase if `OC1` or `OU2` occurs) |
| **`OC1`** | Overcurrent during Acceleration | Ramp time `P2.01` too short or motor stalled; increase `P2.01` |
| **`OU2`** | DC Bus Overvoltage during Deceleration | Regenerative energy spikes DC bus > 780 V; increase `P2.02` |
| **`EF0`** | External Fault / E-Stop Trip | Check E-Stop NC loop and `DI1`/`COM` control wiring |
| **`PF`** | Input Phase Loss | Check MCCB and incoming `R/L1`, `S/L2`, `T/L3` supply connections |
