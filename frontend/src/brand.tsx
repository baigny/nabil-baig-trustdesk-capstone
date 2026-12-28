import { ShieldCheck } from "lucide-react";
import { frontendConfig } from "./config/env";
export function Brand() {
  return (
    <strong className="brand">
      <ShieldCheck size={34} strokeWidth={2.6} />
      {frontendConfig.appName}
    </strong>
  );
}
