import { RotateCcw, Box, Sparkles } from "lucide-react";
import { EDITION_PRESETS } from "./PerfumeModel";
import { LIGHTING_PRESETS } from "./StudioEnvironment";

export function ConfiguratorHUD({
  edition,
  onEditionChange,
  lighting,
  onLightingChange,
  capOpen,
  onCapToggle,
  showPackaging,
  onPackagingToggle,
  interactiveMode,
  onInteractiveToggle,
  onReset,
}) {
  return (
    <aside className="config-dock" aria-label="3D Product Configurator">
      <div className="dock-group">
        <span className="dock-label">Edition</span>
        {Object.entries(EDITION_PRESETS).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            className={`swatch-btn swatch-${key}`}
            title={cfg.label}
            aria-label={cfg.label}
            aria-pressed={edition === key}
            onClick={() => onEditionChange(key)}
          />
        ))}
      </div>

      <div className="dock-group">
        <span className="dock-label">Studio</span>
        {Object.entries(LIGHTING_PRESETS).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            className="pill-btn"
            aria-pressed={lighting === key}
            onClick={() => onLightingChange(key)}
          >
            {cfg.label.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="dock-group">
        <button
          type="button"
          className="pill-btn"
          aria-pressed={capOpen}
          onClick={onCapToggle}
        >
          <Sparkles size={14} />
          {capOpen ? "Close Cap" : "Open Cap"}
        </button>

        <button
          type="button"
          className="pill-btn"
          aria-pressed={showPackaging}
          onClick={onPackagingToggle}
        >
          <Box size={14} />
          {showPackaging ? "Hide Box" : "Show Box"}
        </button>

        <button
          type="button"
          className="pill-btn"
          aria-pressed={interactiveMode}
          onClick={onInteractiveToggle}
        >
          {interactiveMode ? "360° Free Orbit" : "Enable 360°"}
        </button>

        {interactiveMode && (
          <button
            type="button"
            className="pill-btn"
            aria-label="Reset camera"
            onClick={onReset}
          >
            <RotateCcw size={14} />
          </button>
        )}
      </div>
    </aside>
  );
}
