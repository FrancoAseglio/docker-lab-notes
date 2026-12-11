# Session 11: Scanning images for vulnerabilities

**Work from this directory:** `cd 11-image-scanning`

**Goal:** find the known vulnerabilities in what you ship, and know which
ones are yours to fix. You scan the app's image with **Trivy**, find out
which findings come from your dependencies and which from the base image,
compare base images, remove what the app never runs, scan the source
before it is even built, turn the scan into a **CI gate**, and produce an
**SBOM**: the list of everything inside the image.

**Starting state:** Session 10's project running; images
`docker-lab-app:compose` and `docker-lab-app:distroless` (Session 4).
**Ending state:** the same, plus the image `docker-lab-app:slimmed` and
`sbom.cdx.json` in this folder.

| File | What it is |
|---|---|
| `trivy` | Runs Trivy from its image (`aquasec/trivy:0.77.0`), as if it were installed |
| `Dockerfile` | The app's image without npm, yarn and corepack (Step 3) |

Scanner results change every day: new vulnerabilities are published, and
base images are rebuilt. Your numbers will differ from the ones below; the
**pattern** is what matters.

## Golden rule

**Fix what you ship, and stop shipping what you do not run.** Updating
your own dependencies is your job; a vulnerable tool that is not in the
image cannot be exploited.

## Prerequisites

    jq --version

The first scan downloads Trivy's vulnerability database (about 80 MB) into
the volume `docker-lab-trivy-cache`.

---

## Starting checks

    docker image ls docker-lab-app       # compose, distroless (and 1.0)

### Bootstrap

    docker build -t docker-lab-app:distroless -f ../04-multi-stage-builds/Dockerfile ../app
    docker build -t docker-lab-app:compose ../app

---

## Step 1: Scan the app's image

**Do**

    ./trivy image --severity HIGH,CRITICAL docker-lab-app:compose

Then the same results, summarized:

    ./trivy image --quiet --format json --severity HIGH,CRITICAL docker-lab-app:compose \
      | jq -c '.Results[] | select(.Vulnerabilities) | {target: .Target, type: .Type,
               counts: ([.Vulnerabilities[].Severity] | group_by(.) | map({(.[0]): length}) | add)}'

**Expect**

- A **Report Summary** with one line per thing Trivy found: the Alpine
  packages (`alpine`, 0 vulnerabilities), and every `package.json` in the
  image (`node-pkg`).
- Then a table per finding: library, CVE, severity, installed version,
  **fixed version**, title.
- The summary: one line, `{"target":"Node.js","type":"node-pkg","counts":{"CRITICAL":1,"HIGH":34}}`
  or similar.

**Why**

Trivy lists the packages in the image (OS packages from the package
database, language packages from `package.json` and lock files) and
matches them against vulnerability databases. A finding with a **fixed
version** is fixable by upgrading; one without is not, yet.

---

## Step 2: Whose vulnerabilities are they?

**Do**

    ./trivy image --quiet --format json --severity HIGH,CRITICAL docker-lab-app:compose \
      | jq -r '.Results[].Vulnerabilities // [] | .[] | "\(.PkgName) \(.PkgPath)"' \
      | awk '{print $1, ($2 ~ /node_modules\/npm\// ? "(npm, from the base image)" : "(the app)")}' \
      | sort | uniq -c

**Expect**

- Every line says `(npm, from the base image)`: `tar`, `brace-expansion`,
  `cross-spawn`, `pacote`... **None** from the app.

**Why**

`node:22-alpine` includes npm, with its own few hundred dependencies, in
`/usr/local/lib/node_modules/npm`. The app needs npm to **build**
(`npm ci`), never to **run**.

The app's own dependencies are clean because this repository already went
through the fix: a scan flagged the MongoDB driver that `mongoose` 8 pins,
the fix needed `mongoose` 9 (a major upgrade), and the app was updated and
tested. That is the normal path for findings in **your** dependencies:
`npm update` within your version ranges, or a deliberate major upgrade.

---

## Step 3: Remove what you do not run

**Do**

Compare base images:

    for img in docker-lab-app:distroless node:22; do
      echo "== $img"
      ./trivy image --quiet --format json --severity HIGH,CRITICAL "$img" \
        | jq -c '.Results[] | select(.Vulnerabilities) | {target: .Target,
                 counts: ([.Vulnerabilities[].Severity] | group_by(.) | map({(.[0]): length}) | add)}'
    done

Then build the app without npm (read `Dockerfile` first):

    docker build -t docker-lab-app:slimmed ../app -f Dockerfile
    ./trivy image --quiet --format json --severity HIGH,CRITICAL docker-lab-app:slimmed \
      | jq -c '[.Results[] | select(.Vulnerabilities) | .Target]'
    docker run --rm docker-lab-app:slimmed -e 'require("mongoose"); console.log("deps load")'
    docker image ls docker-lab-app

**Expect**

- `distroless`: no npm, so no Node.js findings, but a few in its Debian
  libraries (`{"CRITICAL":1,"HIGH":7}` or so).
- `node:22`: **hundreds** of HIGH findings in Debian packages (compilers,
  libraries, tools), plus npm's.
- `slimmed`: `[]`, nothing HIGH or CRITICAL. The app still loads its
  dependencies: `deps load`.
- `slimmed` is **not smaller** than `compose`.

**Why**

Session 4's lesson, seen from the security side: every package is a
potential finding. The `rm -rf` runs in the same `RUN` as `npm ci`, after
it is no longer needed. The files are gone from the final file system, so
the scanner (and an attacker) cannot find them. They still take space in
the **base image's layers** underneath: deleting in a later layer never
shrinks an image. Only a smaller base (distroless) or a multi-stage build
does.

---

## Step 4: Scan the source, and gate the build

**Do**

    ./trivy fs --quiet --scanners vuln ../app
    ./trivy image --quiet --exit-code 1 --severity CRITICAL --ignore-unfixed docker-lab-app:compose > /dev/null; echo "exit=$?"
    ./trivy image --quiet --exit-code 1 --severity CRITICAL --ignore-unfixed docker-lab-app:slimmed > /dev/null; echo "exit=$?"

**Expect**

- `package-lock.json`: a few `MEDIUM` findings (`glob`, `minimatch`, used
  by `swagger-jsdoc`).
- `exit=1` for `compose` (npm's critical finding), `exit=0` for `slimmed`.

**Why**

`trivy fs` reads the lock file: it finds vulnerable dependencies before
any image is built, in seconds, on every commit. In a pipeline, the image
scan becomes a **gate**: `--exit-code 1` fails the job when it finds
something at the chosen severity. `--ignore-unfixed` keeps the gate to
what someone can actually fix. Findings you have reviewed and accept go in
a `.trivyignore` file, with a comment saying why.

---

## Step 5: An SBOM

**Do**

    ./trivy image --quiet --format cyclonedx --output sbom.cdx.json docker-lab-app:slimmed
    jq '.components | length' sbom.cdx.json
    jq -r '.components[] | select(.name == "mongoose" or .name == "express") | "\(.name) \(.version) \(.purl)"' sbom.cdx.json
    ./trivy sbom --quiet sbom.cdx.json

**Expect**

- About 150 components.
- `express 4.22.x pkg:npm/express@4.22.x` and `mongoose 9.13.x pkg:npm/mongoose@9.13.x`.
- The same findings as a scan of the image, from the file alone.

**Why**

An SBOM (software bill of materials) is the image's ingredient list in a
standard format (CycloneDX or SPDX). Store it with each release: when the
next big vulnerability is announced, you search your SBOMs instead of
re-scanning every image you ever shipped. The supply-chain lab notes go
further: signing images and attaching SBOMs to them.

---

## End of Session 11: checkpoint

- [ ] the `slimmed` scan returns `[]` for HIGH and CRITICAL
- [ ] `sbom.cdx.json` exists, and lists `mongoose`

## Cleanup

    rm sbom.cdx.json
    docker image rm docker-lab-app:slimmed
    docker volume rm docker-lab-trivy-cache        # optional: the next scan downloads the database again

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `unable to find the specified image` | The image is not local: build it (Bootstrap), or check the tag |
| `failed to download vulnerability DB` | No internet, or a rate limit: wait and retry, the cache volume keeps it afterwards |
| `zsh: permission denied: ./trivy` | `chmod +x trivy` |
| Different numbers than above | Expected: the databases and the base images change daily |
| `jq: error: Cannot iterate over null` | No findings at all for that filter: nothing to count |

## Done when you can, without looking

- [ ] scan an image and read a finding: package, installed version, fixed version
- [ ] tell findings in your dependencies from findings in the base image
- [ ] explain why deleting files in a later layer removes findings but not size
- [ ] scan a project's lock file without building it
- [ ] make a pipeline fail on fixable critical findings
- [ ] explain what an SBOM is and what it is for

## Stretch ideas

- Scan for secrets: `echo 'AWS_SECRET_ACCESS_KEY=...' > ../app/leak.env`, build
  with the context's own `.dockerignore`, and `./trivy image --scanners secret`.
  Then remove the file.
- `./trivy config ../03-dockerfile` and `./trivy config ../app`: Dockerfile
  misconfigurations. Session 3's image runs as root (`DS-0002`, HIGH); the
  app's own Dockerfile does not.
- Scan `mongo:8.0` and `mongo-express:1.0.2`: the images you did not build
  are part of what you run too.
