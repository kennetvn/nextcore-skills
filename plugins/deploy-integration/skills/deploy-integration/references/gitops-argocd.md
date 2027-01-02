# Kubernetes / Helm / Argo CD (GitOps)

When a repository ships by pushing a container image and letting Argo CD sync a Helm chart or Kustomize overlay,
the three original roads miss the handoff: CI ends at the registry, and a green workflow proves nothing about the
running pods. This reference records what to put in `deploy-profile.json`, how `verify` proves the running digest,
and three traps measured on a live cluster (`k3s v1.35.5+k3s1`, `Helm v3.22.2`, `Argo CD v3.6.7`, local registry,
`git://` daemon).

Profile example: [templates/deploy-profile.gitops.example.json](../templates/deploy-profile.gitops.example.json).

## 1. What the profile records

Keep `channel: "gha"` (or `"gitlab"`) for the CI pipeline that builds and pushes the image (and, if applicable, opens
the GitOps bump commit), so `deploy-profile-check` still validates the workflow file and secret names. Add two
descriptive blocks on the target:

| Field | Records |
|---|---|
| `imageSource` | `registry` · `repository` · `refMode` (`digest` preferred, never mutable `:latest`) · `updatedBy` (CI step, Image Updater, Renovate, manual PR) · `pullPolicy` |
| `gitops` | `tool` (`argocd`) · `app` (`Application` name + namespace) · `repo` · `path` (Helm chart or Kustomize overlay) · `targetRevision` · `autoSync` (`prune`, `selfHeal`) |
| `verify[]` | HTTP probe(s) plus a `note` stating that status `200` alone does not prove the new version |
| `deployedSha` | `file` set to the Kubernetes field (`pod.status.containerStatuses[].imageID`), `expect` set to the pushed manifest digest (`<repo>@sha256:<digest>`) |

## 2. How `verify` proves the running image digest

Measure four places in order; stop at the first mismatch:

```bash
# 1. Registry manifest digest for the built tag (include OCI index + Docker manifest v2 headers)
curl -sI -H "Accept: application/vnd.oci.image.index.v1+json, application/vnd.docker.distribution.manifest.list.v2+json, application/vnd.docker.distribution.manifest.v2+json, application/vnd.oci.image.manifest.v1+json" \
  "http://127.0.0.1:5050/v2/<image>/manifests/<tag>" | awk -F': ' 'tolower($1)=="docker-content-digest"{print $2}'

# 2. Argo CD revision, sync, health and operation state (wait until operationState.phase != Running)
kubectl get applications.argoproj.io <app> -n argocd \
  -o jsonpath='sync={.status.sync.status} health={.status.health.status} rev={.status.sync.revision} op={.status.operationState.phase}{"\n"}'

# 3. Deployment rollout settled and generation observed (fails non-zero past progressDeadlineSeconds)
kubectl rollout status deploy/<name> -n <ns> --timeout=60s
kubectl get deploy <name> -n <ns> \
  -o jsonpath='gen={.metadata.generation} obs={.status.observedGeneration} upd={.status.updatedReplicas} ready={.status.readyReplicas} avail={.status.availableReplicas} paused={.spec.paused} img={.spec.template.spec.containers[0].image}{"\n"}'

# 4. Every Ready pod's imageID (NOT .image — containerd can report a local config sha256 there)
kubectl get pods -n <ns> -l app=<name> \
  -o jsonpath='{range .items[*]}{.metadata.name}{" ready="}{.status.containerStatuses[0].ready}{" imageID="}{.status.containerStatuses[0].imageID}{"\n"}{end}'
```

Measured notes from the live cluster:

- `status.containerStatuses[0].image` returned the local containerd config hash (`sha256:8570e582...`), whereas
  `status.containerStatuses[0].imageID` matched the pushed registry manifest digest
  (`k3d-nc-reg.localhost:5050/demo-app@sha256:a79e07cf...`). Always compare `imageID`.
- With `maxUnavailable: 0, maxSurge: 1`, both the old `v1` pod and the new `v2` pod briefly appear `Running ready=true`
  at the same time during rollout. Wait for `kubectl rollout status` to finish and check all matching pods.

## 3. Traps (measured on k3s v1.35.5 + Argo CD v3.6.7)

Two image revisions were pushed to a local registry: `v1` (`sha256:531b7eb56bdb...`, body `v1`) and `v2`
(`sha256:a79e07cf5255...`, body `v2`).

### Trap 1 — mutable tag `:latest` with `imagePullPolicy: IfNotPresent`

- Baseline: Helm chart set `tag: "latest"`, `digest: ""`, `pullPolicy: IfNotPresent` while `:latest` pointed to `v1`.
  Argo CD reported `Synced | Healthy`, `http_body=v1`, `imageID=...@sha256:531b7eb56bdb...`.
- Repush `:latest` to `v2` (`sha256:a79e07cf5255...`) with no GitOps commit, then ran
  `argocd.argoproj.io/refresh=hard`.
- Result: Argo CD stayed **`Synced | Healthy`** (`opPhase=Succeeded`, `syncRev=5e56eda`). Even after deleting the pod on
  the same node, the new pod reused the cached layer and served **`v1`** (`imageID=...@sha256:531b7eb56bdb...`).
- Rule: pin immutable digests (`repository@sha256:...`) in GitOps values. If you must use a tag, make it unique per
  build (e.g. git SHA) so Git changes on every push.

### Trap 2 — failing `sync-wave: "-1"` hook blocks the Deployment wave

- Baseline: running `v1` digest, `Synced | Healthy`.
- Pushed a commit (`43a950b`) adding a `batch/v1` `Job` with `argocd.argoproj.io/hook: Sync`,
  `argocd.argoproj.io/sync-wave: "-1"`, `backoffLimit: 0` (`exit 1`) alongside bumping the Deployment digest to `v2`.
- Result (18 s after push + hard refresh):
  - Argo CD reported `sync=OutOfSync`, **`health=Healthy`**, `opPhase=Running` (`Retrying attempt #1...`), and hook
    `Job/demo-migrate-fail: Synced/Failed (Job has reached the specified backoff limit)`.
  - `status.sync.revision` already printed `43a950b`, yet the Deployment stayed on `v1` (`gen=6 obs=6`) and
    `http_body=v1`.
  - Follow-on trap: when a later commit (`62e5315`) removed `migrate-job.yaml`, the in-flight retry operation remained
    stuck on `waiting for completion of hook batch/Job/demo-migrate-fail` until the stuck `/operation` was terminated
    and the failed Job deleted.
- Rule: check `operationState.phase == Succeeded` AND `sync.status == Synced` AND pod `imageID` — never trust
  `health.status == Healthy` or `sync.revision` alone.

### Trap 3 — stuck or paused rollout keeps serving the old version

On `Argo CD v3.6.7`, Argo CD does **not** report `Healthy` for the two Deployment stalls below — older versions or
custom dashboards that check only `sync == Synced` and HTTP `200` (or `Available=True`) still miss them:

| Case | Argo CD `sync` / `health` / `opPhase` | Deployment & pod state | HTTP body |
|---|---|---|---|
| `spec.paused: true` while bumping digest `v1` → `v2` (`progressDeadlineSeconds: 15`) | `Synced` / `Suspended` / `Succeeded` (`syncRev=ece73fb`) | `gen=7 obs=7`, `upd` empty, `ready=1 avail=1`, `Progressing=Unknown(DeploymentPaused)`, pod still on `v1` digest | `v1` |
| Missing tag `:does-not-exist`, `maxUnavailable: 0, maxSurge: 1`, `progressDeadlineSeconds: 15` | `Synced` / `Progressing` at `t=0s` → `Degraded` at `t=20s` / `Succeeded` (`syncRev=9cf5ae8`) | Surge pod `Pending (ImagePullBackOff)`, `Progressing=False(ProgressDeadlineExceeded)`, `kubectl rollout status` exit `1`, old `v1` pod `Available=True` | `v1` |
| Previous revision failed (`opPhase=Failed`), then reset commit synced | `Synced` / **`Healthy`** / `Failed` (`syncRev=dfd5811`, `opRev=43a950b`) | Check `operationState.phase` and `syncResult.revision`, not only `health` | `v1` |

Rule: set a finite `progressDeadlineSeconds` (Kubernetes defaults to 600 s, leaving a stuck rollout non-degraded for
10 minutes), require `health.status == Healthy` **and** `operationState.phase == Succeeded` **and**
`kubectl rollout status` exit `0`, then confirm every Ready pod's `imageID` matches the pushed digest.

## 4. Rollback

Revert the GitOps commit that bumped the image digest (or run `git revert <bump-sha>` and push to `targetRevision`);
with `selfHeal: true`, Argo CD reconciles back to the previous immutable digest without rebuilding. A manual
`kubectl rollout undo` is immediately overwritten when `selfHeal` is enabled.
