// Licence notices of terminology publishers.
//
// Insert the matching RuleSet on EVERY artifact that uses codes of the code
// system (profile, extension, value set, code system):
//   * insert SnomedLicense
// The wording belongs to the publisher. Do not reword it.
// scripts/convention-check.mjs fails when an artifact uses codes of SNOMED CT,
// LOINC, ICD-10-GM or OPS without the matching notice.

// Wording of SNOMED International, as used in the artifacts of the MII core
// data set (mii-kds-module-template v1.0.3, input/fsh/rulesets/license.fsh).
RuleSet: SnomedLicense
* ^copyright = "This material includes SNOMED Clinical Terms® (SNOMED CT®) which is used by permission of SNOMED International. All rights reserved. SNOMED CT®, was originally created by The College of American Pathologists. SNOMED and SNOMED CT are registered trademarks of SNOMED International. Implementers of these artefacts must have the appropriate SNOMED CT Affiliate license."

// Wording of the Regenstrief Institute. Source: LOINC License, section on
// incorporating LOINC content into other products,
// https://loinc.org/kb/license (page last updated 2026-08-06, read 2026-12-24).
// The licence asks that the notice is accessible on the page a product is
// downloaded from. The page "Terminologien und Lizenzen" of the guide carries
// it for that reason.
RuleSet: LoincLicense
* ^copyright = "This material contains content from LOINC (http://loinc.org). LOINC is copyright © Regenstrief Institute, Inc. and the Logical Observation Identifiers Names and Codes (LOINC) Committee and is available at no cost under the license at http://loinc.org/license. LOINC® is a registered United States trademark of Regenstrief Institute, Inc."

// Source citation of the BfArM for the ICD-10-GM, Systematisches Verzeichnis.
// Wording from "Anhang zu den Downloadbedingungen für die ICD-10-GM",
// https://www.bfarm.de/SharedDocs/Downloads/DE/Kodiersysteme/klassifikationen/icd-10-gm/_config/Downloadbedingungen_Anhang.html
// (read 2026-12-24). The parts of the annex that concern printed works
// (ISBN, Deutsche Nationalbibliothek) are left out.
RuleSet: Icd10GmSource
* ^copyright = "Die vorliegende Ausgabe beruht (1) auf der vollständigen amtlichen Fassung der Internationalen statistischen Klassifikation der Krankheiten und verwandter Gesundheitsprobleme, 10. Revision, und (2) auf der australischen ICD-10-AM, First Edition. Die englischsprachige Originalausgabe zu (1) wurde 1992 von der Weltgesundheitsorganisation (WHO) veröffentlicht als International Statistical Classification of Diseases and Related Health Problems, Tenth Revision, Geneva, WHO, Vol. 1, 1992; die englischsprachige Originalausgabe zu (2) wurde 1998 vom australischen National Centre for Classification in Health veröffentlicht als Volume 1 of The International Statistical Classification of Diseases and Related Health Problems, 10th Revision, Australian Modification (ICD-10-AM), First Edition. © zu (1): Weltgesundheitsorganisation (WHO) 1992. © zu (2): Commonwealth of Australia 1998. Der Generaldirektor der Weltgesundheitsorganisation (WHO) hat die Übersetzungsrechte für eine deutschsprachige Ausgabe an das Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) vergeben, das für die Übersetzung allein verantwortlich ist. Das Commonwealth of Australia hat die Übersetzungsrechte für eine deutschsprachige Ausgabe an das Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) vergeben, das für die Übersetzung allein verantwortlich ist. Herausgegeben vom Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) im Auftrag des Bundesministeriums für Gesundheit (BMG)."

// Source citation of the BfArM for the OPS. Wording from "Anhang zu den
// Downloadbedingungen für den OPS",
// https://www.bfarm.de/SharedDocs/Downloads/DE/Kodiersysteme/klassifikationen/ops/_config/Downloadbedingungen_Anhang.html
// (read 2026-12-24).
RuleSet: OpsSource
* ^copyright = "Herausgegeben vom Bundesinstitut für Arzneimittel und Medizinprodukte (BfArM) im Auftrag des Bundesministeriums für Gesundheit (BMG). Die Erstellung erfolgt unter Verwendung der maschinenlesbaren Fassung des Bundesinstituts für Arzneimittel und Medizinprodukte (BfArM)."

// `copyright` is one field. An artifact that uses codes of several of these
// code systems sets ^copyright by hand and joins the notices unchanged, one
// after the other.
//
// TODO(MS): TNM (UICC), ICD-O-3 and Lung-RADS (ACR) have no notice here. Their
// terms of use have not been read yet. Refer to them only until that is done.
