# Notice — data and software in this graph

The graph file (`graph.obj`, shipped compressed as `graph.obj.zst`) is a database derived from the sources below. Reuse of the graph
is subject to their licences. This notice travels with every artifact.

## OpenStreetMap
- Source: Geofabrik GmbH extract of OpenStreetMap (see `manifest.json` for the exact file and SHA-256).
- Licence: Open Data Commons Open Database License 1.0 (ODbL 1.0) — https://opendatacommons.org/licenses/odbl/1-0/
- Attribution: © OpenStreetMap contributors — https://www.openstreetmap.org/copyright
- The graph contains OpenStreetMap data and is a derived database: if you publicly use or share it, keep this attribution and offer
  the derived database under the ODbL.

## Public-transport timetable (GTFS)
- Source: Comune di Milano / AMAT — Agenzia Mobilità Ambiente Territorio, dataset DS929, generated from ATM scheduled service —
  https://dati.comune.milano.it/dataset/ds929-orari-del-trasporto-pubblico-locale-nel-comune-di-milano-in-formato-gtfs
- Licence stated by the publisher: Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- Attribution: Comune di Milano / AMAT. The timetable is the scheduled service only (no real-time data) and is valid only for the dates
  in `gtfs-validity-report.json`; the graph must not be relied on outside them.

## Licence of the Milan graph

- **The graph as a database is offered under the Open Database License 1.0** (link above), free of charge and without
  technical protection measures.
- **The timetable is not relicensed.** Its contents, and the extraction or reuse of the timetable data from this graph,
  remain under CC BY 4.0 alone: no condition of the ODbL or of ours is imposed on them (ODbL section 2.4; CC BY 4.0
  section 2(a)(5)(B)). The unmodified feed is offered as a release of this repository.
- Creator of the timetable: Comune di Milano / AMAT. Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ . The
  material is provided without warranties (CC BY 4.0 section 5).

## Changes made to the sources

Neither source was edited by hand. OpenTripPlanner 2.9.0 parsed the street data and the timetable, kept what routing needs,
linked stops to streets and serialised the result; the service period kept is set by `build-config.json`. The publishers
named above do not endorse this graph.

## Obtaining the database or how to rebuild it (ODbL 4.6)

The graph files are releases of https://github.com/Moov3nt/helekh-otp-graph-build ; that repository also holds the whole
method: pinned inputs with their hashes, configuration, software versions and workflows.

## Showing results

Whoever shows routes computed from the graph states, next to them or one step away: "© OpenStreetMap contributors (ODbL)"
and "Orari: Comune di Milano / AMAT, CC BY 4.0", saying that the data were processed (ODbL 4.3, CC BY 4.0 section 3(a)).

## Software
- OpenTripPlanner 2.9.0 (GNU LGPL v3) — https://www.opentripplanner.org/ — downloaded from Maven Central and not redistributed here.
- Eclipse Temurin JRE container image, pinned by digest in `versions.json`.

## Warranty
The data and the graph are provided as they are, without warranty of accuracy or completeness.
