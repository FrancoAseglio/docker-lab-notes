// Session 11: Scanning images
window.Quiz.questionData.push({
  "id": "scanning",
  "title": "Session 11: Scanning images",
  "short": "Scanning",
  "description": "Trivy image and lock-file scans, base image vs. your dependencies, CI gates, SBOMs.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Trivy",
      "source": "11-image-scanning/README.md",
      "prompt": "Write the command, with the lab's wrapper, that scans `docker-lab-app:compose` for HIGH and CRITICAL vulnerabilities.",
      "placeholder": "./trivy ...",
      "acceptedAnswers": [
        "./trivy image --severity HIGH,CRITICAL docker-lab-app:compose",
        "./trivy image --severity CRITICAL,HIGH docker-lab-app:compose",
        "./trivy image docker-lab-app:compose --severity HIGH,CRITICAL"
      ],
      "canonicalAnswer": "./trivy image --severity HIGH,CRITICAL docker-lab-app:compose",
      "explanation": "`./trivy` runs `aquasec/trivy:0.77.0` in a container with the Docker socket mounted, so it can read local images."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Findings",
      "source": "11-image-scanning/README.md",
      "prompt": "Most HIGH findings in the app's alpine image are in packages under `/usr/local/lib/node_modules/npm`. Whose are they?",
      "options": [
        "The base image's: npm ships with `node:22-alpine`, and the app never runs it",
        "The app's own dependencies from package-lock.json",
        "Alpine's system packages",
        "Trivy's own files"
      ],
      "correct": 0,
      "explanation": "Telling base-image findings from your own decides who fixes them: a newer base image, or a dependency update."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Layers",
      "source": "11-image-scanning/Dockerfile",
      "prompt": "Session 11 deletes npm in a `RUN rm -rf ...` after `npm ci`. The findings disappear, but the image size barely changes. Why?",
      "options": [
        "Files deleted in a later layer are hidden, not removed from the earlier layers",
        "Trivy caches old results",
        "npm is tiny",
        "The size is computed before the RUN step"
      ],
      "correct": 0,
      "explanation": "Layers are stacked: a deletion adds a \"whiteout\" on top. To really save space, do not add the files in the first place (multi-stage)."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Source scan",
      "source": "11-image-scanning/README.md",
      "prompt": "Write the command that scans the app's source folder (`../app`) for vulnerable dependencies, without building an image.",
      "placeholder": "./trivy ...",
      "acceptedAnswers": [
        "./trivy fs --quiet --scanners vuln ../app",
        "./trivy fs --scanners vuln ../app",
        "./trivy fs ../app",
        "./trivy fs --quiet ../app"
      ],
      "canonicalAnswer": "./trivy fs --quiet --scanners vuln ../app",
      "explanation": "Trivy reads `package-lock.json`: problems are found before the image even exists."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "CI gate",
      "source": "11-image-scanning/README.md",
      "prompt": "What makes this command useful as a CI gate?",
      "code": "./trivy image --quiet --exit-code 1 --severity CRITICAL --ignore-unfixed docker-lab-app:compose",
      "options": [
        "`--exit-code 1` makes Trivy fail when it finds fixable CRITICAL vulnerabilities, so the pipeline stops",
        "`--quiet` hides the findings from attackers",
        "`--ignore-unfixed` fixes them automatically",
        "It deletes the image if it fails"
      ],
      "correct": 0,
      "explanation": "`--ignore-unfixed` skips findings with no fix yet, which you could not act on anyway."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "SBOM",
      "source": "11-image-scanning/README.md",
      "prompt": "An SBOM lists the components inside an image, so it can be scanned again later without the image.",
      "correct": true,
      "explanation": "Session 11 writes `sbom.cdx.json` (CycloneDX) and scans it with `./trivy sbom`: new vulnerabilities can be matched against old builds."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Scanning",
      "source": "11-image-scanning/README.md",
      "prompt": "Why do Trivy's numbers change from one day to the next for the same image?",
      "options": [
        "New vulnerabilities are published every day against packages that were already there",
        "Images change by themselves",
        "Trivy picks random samples",
        "The registry modifies the image"
      ],
      "correct": 0,
      "explanation": "The image is the same; the knowledge about it grows. That is why scans belong in CI and on a schedule, not only at build time."
    }
  ]
});
