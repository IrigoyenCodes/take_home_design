// Customer notes are free text. Some of them are about safety, not taste, and the barra must
// not miss those: they get the alert treatment (icon + "Alergia" label), never just a color.

const ALLERGY = /al[eé]rg|lactosa|gluten|cel[ií]ac|nuez|nueces|cacahuate|man[ií]\b|mariscos/i;

export function isAllergyNote(note: string): boolean {
  return ALLERGY.test(note);
}
