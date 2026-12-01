"use client";

import { useEffect, useRef, useState } from "react";
import { useSchematicReveal } from "./useSchematicReveal";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";
/* -------------------------------------------------------------------------- */
/* 04. AD ATTACK-DEFENSE LAB ("PROJECT CERBERUS") — 6-VM TOPOLOGY             */
/* -------------------------------------------------------------------------- */
const CERBERUS_VMS = [
  {
    id: "dc01",
    name: "DC01",
    ip: "192.168.56.10",
    role: "Domain Controller & DNS",
    built: true,
    telemetryNote:
      "Ships Event IDs 4769 (TGS Kerberoast) & 4624/4625 logons via Sysmon + Winlogbeat to SIEM01.",
    attackNote:
      "Exposes Kerberoastable SPNs (svc_mssql, svc_webapp) and triggers honey-account svc_admin_backup.",
    summary:
      "Domain Controller for cerberus.local (built & verified AD DS/DNS baseline); holds SPNs svc_mssql & svc_webapp plus honey-account svc_admin_backup.",
  },
  {
    id: "ca01",
    name: "CA01",
    ip: "192.168.56.11",
    role: "Enterprise CA + ESC1 Honeypot",
    built: false,
    telemetryNote:
      "Certiception + TameMyCerts emit Event ID 4886 alerts when CERBERUS_WebServer_ESC1 is requested.",
    attackNote:
      "Detects AD CS ESC1 certificate template abuse when KALI enumerates vulnerable enrollment rights.",
    summary:
      "Planned/in-progress Enterprise Certificate Authority configured with Certiception & TameMyCerts ESC1 honeypot template CERBERUS_WebServer_ESC1.",
  },
  {
    id: "srv01",
    name: "SRV01",
    ip: "192.168.56.20",
    role: "Member Server + SACL Decoy",
    built: false,
    telemetryNote:
      "Monitors Confidential_Salaries_2024.xlsx via SACL auditing, generating Event ID 4663 on read/access.",
    attackNote:
      "Target for PsExec lateral movement from WS01 and decoy SMB share enumeration.",
    summary:
      "Planned/in-progress Windows member server hosting monitored SMB SACL decoy file Confidential_Salaries_2024.xlsx.",
  },
  {
    id: "ws01",
    name: "WS01",
    ip: "192.168.56.101",
    role: "Domain-Joined Workstation",
    built: true,
    telemetryNote:
      "Forwards Sysmon process creation, network connections, and Event ID 4624 logon records to SIEM01.",
    attackNote:
      "Initial victim foothold host targeted for credential harvesting and PsExec pivoting.",
    summary:
      "Built & verified Windows 10 domain-joined client baseline inside cerberus.local.",
  },
  {
    id: "siem01",
    name: "SIEM01",
    ip: "192.168.56.50",
    role: "Ubuntu Elastic Stack / Kibana",
    built: false,
    telemetryNote:
      "Ingests Winlogbeat + Sysmon streams (4886, 4769, 4625, 4663, 4624) and evaluates Sigma rules.",
    attackNote:
      "Correlates noisy BloodHound, Kerberoasting, PsExec, and ESC1 abuse signatures in real time.",
    summary:
      "Planned/in-progress Ubuntu Elastic Stack + Kibana collector running Sigma detection rules across Windows event telemetry.",
  },
  {
    id: "kali",
    name: "KALI",
    ip: "Attacker VM (.56.x)",
    role: "Red-Team Simulation Runner",
    built: false,
    telemetryNote:
      "No agent telemetry installed; activity is surfaced solely through target host logs & SIEM rules.",
    attackNote:
      "Executes BloodHound Recon -> Kerberoasting -> PsExec Lateral Movement -> AD CS ESC1 Honeypot Trigger.",
    summary:
      "Planned attacker workstation executing scripted AD attack emulation steps against cerberus.local.",
  },
] as const;

const TELEMETRY_EVENTS = [
  "Event 4886 · AD CS Request",
  "Event 4769 · Kerberos TGS",
  "Event 4625 · Failed Logon",
  "Event 4663 · SACL Decoy Hit",
  "Event 4624 · Lateral Logon",
] as const;

const KILL_CHAIN_STEPS = [
  "01 BloodHound Recon",
  "02 Kerberoasting SPNs",
  "03 PsExec Lateral Move",
  "04 AD CS ESC1 Trap",
] as const;

export function AdTopologyVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSchematicReveal(rootRef);
  const [mode, setMode] = useState<"defense" | "attack">("defense");
  const [selectedId, setSelectedId] =
    useState<(typeof CERBERUS_VMS)[number]["id"]>("dc01");
  const detailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    CERBERUS_VMS.find((n) => n.id === selectedId) ?? CERBERUS_VMS[0];

  useEffect(() => {
    if (reducedMotion || !detailRef.current) return;
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }
    );
  }, [selectedId, mode, reducedMotion]);

  return (
    <div ref={rootRef} className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
            PROJECT CERBERUS // CERBERUS.LOCAL (192.168.56.0/24)
          </div>
          <div className="mt-1 font-mono text-[10px] uppercase text-[#9BA0AA]/75">
            SOLID BORDER = BUILT BASELINE · DASHED BORDER = PLANNED / IN-PROGRESS
          </div>
        </div>

        {/* Interactive Mode Toggle */}
        <div
          role="group"
          aria-label="Topology visualization mode"
          className="inline-flex border border-white/[0.12] bg-[#141416] p-0.5 font-mono text-[10px]"
        >
          <button
            type="button"
            onClick={() => setMode("defense")}
            aria-pressed={mode === "defense"}
            className={`px-3 py-1.5 tracking-[0.08em] uppercase transition-colors ${
              mode === "defense"
                ? "bg-[#4F7DF0] text-white"
                : "text-[#9BA0AA] hover:text-[#F4F2EE]"
            }`}
          >
            DEFENSE &amp; TELEMETRY FLOW
          </button>
          <button
            type="button"
            onClick={() => setMode("attack")}
            aria-pressed={mode === "attack"}
            className={`px-3 py-1.5 tracking-[0.08em] uppercase transition-colors ${
              mode === "attack"
                ? "bg-[#D94E28] text-white"
                : "text-[#9BA0AA] hover:text-[#F4F2EE]"
            }`}
          >
            EMULATED KILL CHAIN
          </button>
        </div>
      </div>

      {/* Animated SVG Flow Bus for Active Mode */}
      <div className="mb-4 border border-white/[0.08] bg-[#141416] px-4 py-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase">
          <span
            className={mode === "defense" ? "text-[#4F7DF0]" : "text-[#D94E28]"}
          >
            {mode === "defense"
              ? "SYSMON + WINLOGBEAT -> SIEM01 + SIGMA DETECTION TRIGGERS"
              : "KALI RED-TEAM EXECUTION PATH ACROSS CERBERUS.LOCAL"}
          </span>
          <span className="text-[#9BA0AA]">
            {mode === "defense" ? "BLUE TEAM PIPELINE" : "RED TEAM SEQUENCE"}
          </span>
        </div>

        <svg viewBox="0 0 720 14" className="mb-2.5 h-3.5 w-full" aria-hidden="true">
          <path
            id="cerberus-mode-bus"
            d="M 8 7 L 712 7"
            fill="none"
            stroke={mode === "defense" ? "#4F7DF0" : "#D94E28"}
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          {!reducedMotion && (
            <circle
              r="2.8"
              fill={mode === "defense" ? "#4F7DF0" : "#D94E28"}
            >
              <animateMotion dur="2.8s" repeatCount="indefinite">
                <mpath href="#cerberus-mode-bus" />
              </animateMotion>
            </circle>
          )}
        </svg>

        <div className="flex flex-wrap gap-2">
          {(mode === "defense" ? TELEMETRY_EVENTS : KILL_CHAIN_STEPS).map(
            (chip) => (
              <span
                key={chip}
                className={`border px-2.5 py-1 font-mono text-[10px] ${
                  mode === "defense"
                    ? "border-[#4F7DF0]/35 bg-[#101012] text-[#C7CBD4]"
                    : "border-[#D94E28]/40 bg-[#101012] text-[#F4F2EE]"
                }`}
              >
                {chip}
              </span>
            )
          )}
        </div>
      </div>

      {/* 6-VM Topology Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CERBERUS_VMS.map((vm) => {
          const active = vm.id === selectedId;
          const accentColor =
            mode === "defense" ? "border-[#4F7DF0]" : "border-[#D94E28]";
          return (
            <button
              key={vm.id}
              type="button"
              onClick={() => setSelectedId(vm.id)}
              aria-pressed={active}
              className={`schematic-node p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                vm.built
                  ? active
                    ? `border-2 ${accentColor} bg-[#181619]`
                    : "border border-white/25 bg-[#141416] hover:border-white/45"
                  : active
                    ? `border-2 border-dashed ${accentColor} bg-[#181619]`
                    : "border border-dashed border-white/[0.15] bg-[#141416]/75 hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] uppercase">
                <span className={vm.built ? "text-[#4F7DF0]" : "text-[#9BA0AA]"}>
                  {vm.built ? "BUILT" : "PLANNED / IN-PROGRESS"}
                </span>
                <span className="text-[#9BA0AA]">{vm.ip}</span>
              </div>
              <div className="mt-2 text-sm font-semibold text-[#F4F2EE]">
                {vm.name}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[#9BA0AA]">
                {vm.role}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected VM Inspector */}
      <div
        ref={detailRef}
        className="mt-4 border border-white/[0.08] bg-[#141416] p-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
          <span className="font-semibold text-[#F4F2EE]">
            {current.name} ({current.ip}) — {current.role}
          </span>
          <span className={current.built ? "text-[#4F7DF0]" : "text-[#D94E28]"}>
            {current.built ? "IMPLEMENTED IN REPO" : "PLANNED / IN-PROGRESS"}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#C7CBD4]">
          {current.summary}
        </p>
        <p className="mt-2 border-t border-white/[0.06] pt-2 font-mono text-[11px] text-[#9BA0AA]">
          <strong className="text-[#F4F2EE]">
            {mode === "defense" ? "Telemetry Rule: " : "Attack Path: "}
          </strong>
          {mode === "defense" ? current.telemetryNote : current.attackNote}
        </p>
      </div>
    </div>
  );
}

