import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Building2, Mail, MapPin, Phone } from "lucide-react";
import { INDIA_REGIONS, indiaRegionPoint } from "@/lib/india-regions";
import { STUDIO_BRANCHES, STUDIO_CONTACT, STUDIO_LOCATIONS, type StudioLocation } from "@/lib/contact";

const HEAD_OFFICE = STUDIO_LOCATIONS.find(location => location.kind === "office");
const OFFICE_LOCATIONS: StudioLocation[] = [
  ...(HEAD_OFFICE ? [{ ...HEAD_OFFICE, address: STUDIO_CONTACT.address }] : []),
  ...STUDIO_BRANCHES,
];
const OFFICE_REGIONS = INDIA_REGIONS.filter(region =>
  OFFICE_LOCATIONS.some(location => location.city.endsWith(`, ${region.name}`)),
).map(region => region.name);

interface MapPinData {
  id: string;
  pinKind: "office" | "branch";
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  image?: string | undefined;
  count: number;
  items: StudioLocation[];
}

const PIN_PATH = "M0 0 C-1.6 -4.2 -9 -7.6 -9 -14 A9 9 0 1 1 9 -14 C9 -7.6 1.6 -4.2 0 0 Z";

function PinGlyph({ kind }: { kind: MapPinData["pinKind"] }) {
  if (kind === "office") {
    return <g className="contact-pin-glyph"><rect x="-3.4" y="-16.8" width="1.9" height="6.2" /><rect x="-0.95" y="-18.6" width="1.9" height="8" /><rect x="1.5" y="-15.4" width="1.9" height="4.8" /></g>;
  }
  return <circle className="contact-pin-glyph" cy="-14" r="2.4" />;
}

export default function ContactLocations() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string[]>(OFFICE_REGIONS);
  const [focusedRegion, setFocusedRegion] = useState("Telangana");
  const [activePin, setActivePin] = useState<string | null>(HEAD_OFFICE?.id ?? null);
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setHoveredPin(null);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, []);

  function resetLocations() {
    setHoveredPin(null);
    setActive(OFFICE_REGIONS);
    setFocusedRegion("Telangana");
    setActivePin(HEAD_OFFICE?.id ?? null);
  }

  const pins: MapPinData[] = OFFICE_LOCATIONS.map(location => ({
    ...location,
    pinKind: location.kind === "office" ? "office" : "branch",
    count: 1,
    items: [location],
  }));
  const tooltipPin = pins.find(pin => pin.id === hoveredPin);

  function selectRegion(name: string) {
    setActive([name]);
    setFocusedRegion(name);
  }

  function moveRegion(index: number, key: string) {
    const offset = key === "ArrowRight" || key === "ArrowDown" ? 1 : key === "ArrowLeft" || key === "ArrowUp" ? -1 : 0;
    if (!offset) return;
    const next = INDIA_REGIONS[(index + offset + INDIA_REGIONS.length) % INDIA_REGIONS.length];
    if (!next) return;
    selectRegion(next.name);
    root.current?.querySelector<SVGPathElement>(`[data-region-index="${(index + offset + INDIA_REGIONS.length) % INDIA_REGIONS.length}"]`)?.focus();
  }

  return <section ref={root} className="contact-locations" aria-labelledby="contact-map-title">
    <header className="contact-map-heading">
      <h2 id="contact-map-title">Our Presence <span>Across India.</span></h2>
    </header>
    <div className="contact-map-layout">
      <div className="contact-map-wrap">
        <svg className="contact-india-map" viewBox="0 0 550 600" aria-label="States and union territories of India">
          <title>India — states and union territories</title>
          {INDIA_REGIONS.map((region, index) => <path key={region.name} d={region.path} fillRule="evenodd" data-region-index={index} className={`contact-region ${active.includes(region.name) ? "is-active" : ""}`} role="button" tabIndex={focusedRegion === region.name ? 0 : -1} aria-label={region.name} aria-pressed={active.includes(region.name)} onClick={() => selectRegion(region.name)} onKeyDown={event => {
            if (["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
              event.preventDefault();
              if (event.key === "Enter" || event.key === " ") selectRegion(region.name);
              else moveRegion(index, event.key);
            }
          }}><title>{region.name}</title></path>)}
          <g className="contact-pins">
            {pins.map((pin, index) => {
              const point = indiaRegionPoint(pin.longitude, pin.latitude);
              const isActive = activePin === pin.id;
              return <g key={pin.id} className={`contact-pin contact-pin--${pin.pinKind}${isActive ? " is-active" : ""}`} transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`} role="button" tabIndex={0} aria-label={`${pin.name}, ${pin.city}`} aria-pressed={isActive} onMouseEnter={() => setHoveredPin(pin.id)} onMouseLeave={() => setHoveredPin(null)} onFocus={() => setHoveredPin(pin.id)} onBlur={() => setHoveredPin(null)} onClick={() => setActivePin(pin.id)} onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActivePin(pin.id); }
              }}>
                <g transform="scale(1.5)">
                  <g className="contact-pin-marker" style={{ animationDelay: `${index * 90}ms` }}>
                    {isActive && <circle className="contact-pin-ripple" r="9" style={{ animationDelay: `${index * 90 + 420}ms` }} />}
                    <path className="contact-pin-body" d={PIN_PATH} />
                    <circle className="contact-pin-face" cy="-14" r="5.6" />
                    <PinGlyph kind={pin.pinKind} />
                    {pin.count > 1 && <text className="contact-pin-count" y="-24" textAnchor="middle">{pin.count}</text>}
                  </g>
                </g>
              </g>;
            })}
          </g>
        </svg>
        {tooltipPin && (() => {
          const point = indiaRegionPoint(tooltipPin.longitude, tooltipPin.latitude);
          return <div className="contact-pin-tooltip" role="status" style={{ left: `clamp(96px, ${(point.x / 550 * 100).toFixed(2)}%, calc(100% - 96px))`, top: `${(point.y / 600 * 100).toFixed(2)}%` }}>
            {tooltipPin.image && <img src={tooltipPin.image} alt="" />}
            <span className="contact-pin-tooltip-text"><strong>{tooltipPin.name}</strong><span>{tooltipPin.city}</span></span>
          </div>;
        })()}
      </div>
      <div className="contact-presence">
        <div className="contact-presence-tabs" role="tablist" aria-label="SEA locations">
          <button type="button" role="tab" aria-selected={true} className="contact-presence-tab is-active" onClick={resetLocations}>
            <MapPin size={16} aria-hidden="true" />Our Locations
          </button>
        </div>
        <div className="contact-presence-panel" role="tabpanel">
          <ul className="contact-location-list">
            {OFFICE_LOCATIONS.map(office => {
              const isHeadOffice = office.kind === "office";
              const isActive = activePin === office.id;
              const Icon = isHeadOffice ? Building2 : MapPin;
              const displayAddress = office.address ?? office.placeholderAddress;
              return <li key={office.id}>
                <article className={`contact-office-card${isActive ? " is-active" : ""}`}>
                  <button
                    type="button"
                    className="contact-office-select"
                    aria-pressed={isActive}
                    onClick={() => setActivePin(office.id)}
                  >
                    <h3><Icon size={20} aria-hidden="true" />{office.name}</h3>
                    <p className="contact-office-city">{office.city}</p>
                    {displayAddress && (
                      <p className={`contact-office-address${!office.address ? " contact-office-address--placeholder" : ""}`}>
                        {displayAddress}
                      </p>
                    )}
                  </button>
                  {(isHeadOffice || office.address) && (
                    <div className="contact-office-links">
                      {isHeadOffice && (
                        <>
                          <a href={`tel:${STUDIO_CONTACT.phone.replace(/\s/g, "")}`}><Phone size={15} aria-hidden="true" />{STUDIO_CONTACT.phone}</a>
                          <a href={`mailto:${STUDIO_CONTACT.email}`}><Mail size={15} aria-hidden="true" />{STUDIO_CONTACT.email}</a>
                        </>
                      )}
                      {office.address && (
                        <a href={office.directionsUrl ?? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(office.address)}`} target="_blank" rel="noopener noreferrer">
                          <MapPin size={15} aria-hidden="true" />Get Directions<ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </li>;
            })}
          </ul>
        </div>
      </div>
    </div>
  </section>;
}
