// Licence notices of terminology publishers.
//
// Insert the matching RuleSet on EVERY artifact that uses codes of the code
// system (profile, extension, value set, code system):
//   * insert SnomedLicense
// The wording belongs to the publisher. Do not reword it.
// scripts/convention-check.mjs fails when an artifact uses SNOMED CT codes
// without this notice.

// Wording of SNOMED International.
RuleSet: SnomedLicense
* ^copyright = "This material includes SNOMED Clinical Terms® (SNOMED CT®) which is used by permission of SNOMED International. All rights reserved. SNOMED CT®, was originally created by The College of American Pathologists. SNOMED and SNOMED CT are registered trademarks of SNOMED International. Implementers of these artefacts must have the appropriate SNOMED CT Affiliate license."

// TODO(MS): RuleSets for LOINC (Regenstrief Institute) and for the
// classifications of the BfArM (ICD-10-GM, OPS). Take the wording from the
// publishers. Do not write it from memory.
