// Publisher and contact of every artifact of this IG.
//   * insert Publisher      caret paths: Profile, Extension, Logical, ValueSet, CodeSystem
//   * insert PublisherInstance   instance paths: CapabilityStatement, SearchParameter, ...

RuleSet: Publisher
* ^publisher = "MiHUB – Medical Informatics Hub (Forschungsgruppe Digital Health, TU Dresden)"
* ^contact.telecom.system = #url
* ^contact.telecom.value = "https://mihub.digital"

RuleSet: PublisherInstance
* publisher = "MiHUB – Medical Informatics Hub (Forschungsgruppe Digital Health, TU Dresden)"
* contact.telecom.system = #url
* contact.telecom.value = "https://mihub.digital"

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
