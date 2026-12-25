// Publisher, contact and version algorithm of every artifact of this IG. The
// extension states that versions follow SemVer. It is part of the extension
// package that SUSHI and the IG Publisher load and needs no dependency.
//   * insert Publisher      caret paths: Profile, Extension, Logical, ValueSet, CodeSystem
//   * insert PublisherInstance   instance paths: CapabilityStatement, SearchParameter, ...

RuleSet: Publisher
* ^publisher = "MiHUB – Medical Informatics Hub (Forschungsgruppe Digital Health, TU Dresden)"
* ^contact.telecom.system = #url
* ^contact.telecom.value = "https://mihub.digital"
* ^extension[+].url = "http://hl7.org/fhir/StructureDefinition/artifact-versionAlgorithm"
* ^extension[=].valueCoding = http://hl7.org/fhir/version-algorithm#semver

RuleSet: PublisherInstance
* publisher = "MiHUB – Medical Informatics Hub (Forschungsgruppe Digital Health, TU Dresden)"
* contact.telecom.system = #url
* contact.telecom.value = "https://mihub.digital"
* extension[+].url = "http://hl7.org/fhir/StructureDefinition/artifact-versionAlgorithm"
* extension[=].valueCoding = http://hl7.org/fhir/version-algorithm#semver

// Version for instances of PlanDefinition and ActivityDefinition. SUSHI writes
// the version of the IG into profiles and terminology, not into instances. Rule
// C13 compares both. Release Please changes the line.
RuleSet: DefinitionVersion
* version = "{{VERSION}}" // x-release-please-version

// English translation of a German title or description.
//   * insert Translation(^title, en, "Example patient")
// A text with a comma or a closing bracket goes into double square brackets:
//   * insert Translation(^description, en, [["First part, second part."]])
RuleSet: Translation(path, lang, text)
* {path}.extension[+].url = "http://hl7.org/fhir/StructureDefinition/translation"
* {path}.extension[=].extension[+].url = "lang"
* {path}.extension[=].extension[=].valueCode = #{lang}
* {path}.extension[=].extension[+].url = "content"
* {path}.extension[=].extension[=].valueString = {text}
