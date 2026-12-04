// Valorile fixe ale câmpului urgenta și etichetele lor, într-un singur loc.
// Coincid cu ENUM-ul din database/schema.sql și cu validarea din backend.
export const URGENTE = [
  { value: "scazuta", label: "Scăzută" },
  { value: "medie", label: "Medie" },
  { value: "mare", label: "Mare" }
];

export const ETICHETE_URGENTA = Object.fromEntries(
  URGENTE.map((u) => [u.value, u.label])
);

export const FARA_CATEGORIE = "Fără categorie";

export function formateazaData(iso) {
  return new Date(iso).toLocaleString("ro-RO", {
    dateStyle: "long",
    timeStyle: "short"
  });
}
