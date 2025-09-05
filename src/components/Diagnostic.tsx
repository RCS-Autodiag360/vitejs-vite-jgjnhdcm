import { useState } from "react";

interface DiagnosticProps {
  data: any;
  onChange: (data: any) => void;
}

export default function Diagnostic({ data, onChange }: DiagnosticProps) {
  const [tab, setTab] = useState("carrosserie");

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Diagnostic</h2>
      <div className="flex gap-2 mb-4">
        {["carrosserie", "habitacle", "niveaux", "train"].map((t) => (
          <button
            key={t}
            className={`px-3 py-1 rounded ${
              tab === t ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "carrosserie" && <Carrosserie data={data} onChange={onChange} />}
      {tab === "habitacle" && <Habitacle data={data} onChange={onChange} />}
      {tab === "niveaux" && <Niveaux data={data} onChange={onChange} />}
      {tab === "train" && <TrainRoulant data={data} onChange={onChange} />}
    </div>
  );
}

/* ------------------- Carrosserie ------------------- */
function Carrosserie({ data, onChange }: any) {
  const zones = ["Avant", "Arrière", "Côtés", "Toit", "Pare-brise", "Autres"];
  const anomalies: string[] = data.anomalies || [];

  function toggle(zone: string) {
    const updated = anomalies.includes(zone)
      ? anomalies.filter((z) => z !== zone)
      : [...anomalies, zone];
    onChange({ ...data, anomalies: updated });
  }

  return (
    <div>
      <h3 className="font-semibold mb-2">Carrosserie</h3>
      <div className="grid grid-cols-2 gap-2">
        {zones.map((z) => (
          <label
            key={z}
            className="flex items-center gap-2 p-2 border rounded bg-white shadow-sm"
          >
            <input
              type="checkbox"
              checked={anomalies.includes(z)}
              onChange={() => toggle(z)}
            />
            {z}
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-gray-500">📸 Photos à ajouter ici</p>
    </div>
  );
}

/* ------------------- Habitacle ------------------- */
function Habitacle({ data, onChange }: any) {
  return (
    <div>
      <h3 className="font-semibold mb-2">Habitacle</h3>
      <textarea
        className="w-full border rounded p-2"
        value={data.voyants || ""}
        onChange={(e) => onChange({ ...data, voyants: e.target.value })}
        placeholder="Ex : voyant moteur, ABS..."
      />
    </div>
  );
}

/* ------------------- Niveaux ------------------- */
function Niveaux({ data, onChange }: any) {
  const items = ["Huile moteur", "Liquide de refroidissement", "Liquide de frein", "Carburant", "AdBlue", "Cérine"];

  return (
    <div>
      <h3 className="font-semibold mb-4">Niveaux</h3>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item}>
            <label className="block mb-1">{item}</label>
            <input
              type="range"
              min="0"
              max="125"
              step="25"
              value={data[item] || 0}
              onChange={(e) =>
                onChange({ ...data, [item]: Number(e.target.value) })
              }
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
              <span>125%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------- Train roulant ------------------- */
function TrainRoulant({ data, onChange }: any) {
  const items = [
    "Amortisseur avant",
    "Butée de suspension",
    "Palier / Barre stabilisatrice AV",
    "Rotule direction / axiale",
    "Soufflet de direction",
    "Triangle suspension / bras / rotules",
    "Cardan / Soufflet de cardan AV ou AR",
    "Amortisseur arrière",
  ];

  return (
    <div>
      <h3 className="font-semibold mb-4">Train roulant</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item}
            className="flex justify-between items-center p-2 border rounded shadow-sm bg-white"
          >
            <span>{item}</span>
            <select
              className="border rounded p-1"
              value={data[item] || ""}
              onChange={(e) =>
                onChange({ ...data, [item]: e.target.value })
              }
            >
              <option value="">--</option>
              <option value="OK">✅ OK</option>
              <option value="A prévoir">⚠️ À prévoir</option>
              <option value="A changer">❌ À changer</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
