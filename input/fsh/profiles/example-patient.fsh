// Example profile of the template. Replace it with the profiles of the IG.
// Resource ids follow mihub-<kind>-<module>-<name>, see docs/conventions.md.
Profile: MiHUB_PR_Core_ExamplePatient
Parent: Patient
Id: mihub-pr-core-example-patient
Title: "Beispielpatient"
Description: "Beispielprofil der Vorlage. Es zeigt Kennung, Titel und Übersetzung und wird im Leitfaden ersetzt."
* insert Publisher
* insert Translation(^title, en, "Example patient")
* insert Translation(^description, en, [["Example profile of the template. It shows identifier, title and translation and is replaced in the guide."]])
* ^status = #draft
* ^experimental = true
* name 1..* MS
* name.family 1..1 MS
* birthDate MS
