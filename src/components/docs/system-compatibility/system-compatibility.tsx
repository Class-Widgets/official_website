import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { useLocation } from "react-router";
import { getLocaleFromPathname } from "../../../lib/copy";
import { systemCompatibilityCopy, type SystemCompatibilityCopy } from "./copy";
import { detectSystemCompatibility, type CompatibilityResult } from "./detect";

function architectureLabel(result: CompatibilityResult, copy: SystemCompatibilityCopy) {
  if (result.architecture === "x64") return copy.architecture64;
  if (result.architecture === "x86") return copy.architecture32;
  return copy.architectureArm;
}

export function SystemCompatibility() {
  const copy = systemCompatibilityCopy[getLocaleFromPathname(useLocation().pathname)];
  const [result, setResult] = useState<CompatibilityResult | null>(null);

  useEffect(() => {
    let active = true;
    void detectSystemCompatibility().then((value) => {
      if (active) setResult(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const status = result?.status;
  const heading =
    status === "supported"
      ? copy.supported
      : status === "unsupported"
        ? copy.unsupported
        : status === "warning"
          ? copy.supported
          : status === "unknown"
            ? copy.undetectable
            : copy.checking;
  const Icon =
    status === "supported"
      ? CircleCheck
      : status === "unsupported"
        ? CircleX
        : status === "warning"
          ? CircleAlert
          : status === "unknown"
            ? CircleAlert
            : LoaderCircle;
  const details =
    result?.status === "supported"
      ? copy.meets
      : result?.status === "warning"
        ? copy.armWarning
        : result?.status === "unsupported" && result.issue === "architecture"
          ? copy.architectureNotSupported
          : result?.status === "unsupported" && result.issue === "platform"
            ? copy.platformNotSupported
            : result?.status === "unsupported"
              ? copy.below
              : result?.issue === "architecture-unknown"
                ? copy.systemArchitectureUnknown
                : copy.cannotVerify;
  const systemText =
    result?.platform === "Windows" && result.version
      ? `Windows ${result.version}${result.architecture ? `，${architectureLabel(result, copy)}` : ""}`
      : result?.platform === "macOS" && result.version
        ? `macOS ${result.version} (64-bit)`
        : result?.platform || copy.unknownVersion;
  const displayStatus =
    status === "warning" ? "warning" : status === "unknown" ? "unknown" : (status ?? "checking");

  return (
    <section
      className={`docs-compatibility docs-compatibility--${displayStatus}`}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="docs-compatibility__heading">
        <Icon
          size={20}
          aria-hidden="true"
          className={!status ? "docs-compatibility__spinner" : undefined}
        />
        <strong>{heading}</strong>
      </div>
      {result && (
        <div className="docs-compatibility__details">
          <p className="docs-compatibility__version">{details}</p>
          <p className="docs-compatibility__system">
            {copy.operatingSystem}
            {systemText}
          </p>
        </div>
      )}
    </section>
  );
}
