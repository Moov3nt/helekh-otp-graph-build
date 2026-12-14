// Writes the manifest that travels with the graph: what it was built from, with which software, and how long the feed is valid.
//   node write-manifest.mjs --out manifest.json --territory t --versions versions.json --sources sources.json
//        --osm-sha256 H --gtfs-sha256 H --gtfs-bytes N --graph-sha256 H --graph-bytes N --compressed-sha256 H --compressed-bytes N
//        --validity validity.json --smoke smoke.json --config-sha256 H --build-fingerprint H --run-id ID --commit SHA --heap-gb N
import { readFileSync, writeFileSync } from 'node:fs';

const args = new Map();
for (let index = 2; index < process.argv.length; index += 2) args.set(process.argv[index], process.argv[index + 1]);
const need = (name) => args.get(name) ?? (console.error(`write-manifest: ${name} is required`), process.exit(1));
const json = (name) => JSON.parse(readFileSync(need(name), 'utf8'));
const versions = json('--versions');
const sources = json('--sources');
const validity = json('--validity');
const smoke = json('--smoke');
const buildFingerprint = need('--build-fingerprint');
if (!/^[0-9a-f]{64}$/.test(buildFingerprint)) {
  console.error('write-manifest: --build-fingerprint must be 64 lower-case hex digits');
  process.exit(1);
}

// What the graph may be relied on for. The deployment and the Journey Service read lastServiceDate and usableUntil as the
// coverage horizon, so both carry the usable date; the last day that has any trip is kept beside it.
const usableUntil = validity.effective.usableUntil ?? validity.effective.lastServiceDate;

const manifest = {
  schema: 'otp-graph-manifest-v2',
  territory: need('--territory'),
  buildFingerprint,
  builtAtUtc: new Date().toISOString(),
  workflow: { runId: need('--run-id'), commit: need('--commit') },
  software: { otpVersion: versions.otpVersion, otpJarSha256: versions.otpJarSha256, javaImage: versions.javaImage, heapGigabytes: Number(need('--heap-gb')) },
  inputs: {
    gtfs: { name: sources.gtfs.name, url: sources.gtfs.url, publisherUrl: sources.gtfs.publisherUrl, catalogPage: sources.gtfs.catalogPage, version: sources.gtfs.version, sha256: need('--gtfs-sha256'), bytes: Number(need('--gtfs-bytes')), declaredValidity: { from: sources.gtfs.validFrom, until: sources.gtfs.validUntil }, license: sources.gtfs.license, licenseUrl: sources.gtfs.licenseUrl, attribution: sources.gtfs.attribution },
    osm: { name: sources.osm.name, url: sources.osm.url, publisherUrl: sources.osm.publisherUrl, publisherMd5Url: sources.osm.publisherMd5Url, md5: sources.osm.md5, sha256: need('--osm-sha256'), bytes: sources.osm.bytes, license: sources.osm.license, attribution: sources.osm.attribution },
  },
  configurationSha256: need('--config-sha256'),
  gtfsValidity: { referenceDate: validity.referenceDate, ...validity.effective, lastServiceDate: usableUntil, lastScheduledDate: validity.effective.lastServiceDate, verdict: validity.verdict },
  graph: { file: 'graph.obj', bytes: Number(need('--graph-bytes')), sha256: need('--graph-sha256'), compressed: { file: 'graph.obj.zst', bytes: Number(need('--compressed-bytes')), sha256: need('--compressed-sha256') } },
  routingCheck: { verdict: smoke.verdict, itineraryCount: smoke.itineraryCount, itinerariesWithTransit: smoke.itinerariesWithTransit, query: smoke.query },
  usableUntil,
  licensing: {
    graphDatabase: { license: 'ODbL-1.0', url: 'https://opendatacommons.org/licenses/odbl/1-0/' },
    contents: [
      { source: 'gtfs', license: sources.gtfs.license, licenseUrl: sources.gtfs.licenseUrl, attribution: sources.gtfs.attribution, note: 'Not relicensed: no ODbL condition applies to the timetable data.' },
      { source: 'osm', license: sources.osm.license, attribution: sources.osm.attribution },
    ],
    modifications: 'Parsed, filtered, linked and serialised into a routing graph by OpenTripPlanner; no manual edit.',
    rebuild: 'https://github.com/Moov3nt/helekh-otp-graph-build',
  },
  note: 'The graph answers transit queries only for dates inside the GTFS validity above. After usableUntil rebuild from a newer feed.',
};
writeFileSync(need('--out'), `${JSON.stringify(manifest, null, 2)}\n`);
