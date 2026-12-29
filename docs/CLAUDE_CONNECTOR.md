# Remote Claude Code connector

The optional connector exposes Motion Forge through MCP Streamable HTTP. Claude
Code can get the spec reference, submit a spec for project validation, approval
stills or MP4 rendering, poll the job, and download the resulting files. It does
not generate a spec from a prompt itself; Claude writes the spec. The editor
continues to work offline without the connector.

## Before deployment

This is a **single-operator, trusted-client** service, not a multi-user hosting
platform. Everyone with the bearer token can submit work and download every job.
It has no per-user isolation, quotas, automatic cleanup or OAuth. A job can use
significant CPU, GPU and disk; a spec is not a security sandbox. Run under a
dedicated low-privilege account on an isolated machine with appropriate OS-level
resource limits, firewall, restricted filesystem permissions and monitoring.
Do not expose it directly to the internet or use it for untrusted users.

The connector listens on `127.0.0.1` only and serves plain HTTP there. For remote
use, an operator must configure an authenticated, TLS-terminating reverse proxy
or private VPN, reachable by the Claude Code machine. Preserve `/mcp` and
`/artifacts/` paths and the `Authorization` header; do not log that header.
Use HTTPS for remote traffic, including downloads. This repository does not
deploy or configure the proxy. The shared bearer token is not OAuth and this is
not a ready-made Claude.ai Directory connector.

Install Node 20+, dependencies and the Playwright browser, and configure FFmpeg
as described in the main README. Rendering requires the same browser, FFmpeg and
graphics support as `compose.cjs`. Use an output directory **outside** this repo,
restricted to the service account. Set a randomly generated, secret token of at
least 32 bytes. For example, in PowerShell on the server:

```powershell
Set-Location 'C:\path\to\WMGE'
npm install
npx playwright install chromium
$env:MOTION_CONNECTOR_TOKEN = '<your securely generated secret>'
$env:MOTION_CONNECTOR_OUTPUT = 'C:\private\motion-forge-jobs'
$env:MOTION_CONNECTOR_PORT = '4174'
npm run connector
```

Keep the process supervised on the server and inject the token using your
deployment's secret manager rather than committing it or saving it in scripts.
The output directory contains private specs, projects, images, videos, job logs
and status files. Back it up or delete individual finished job directories
according to your retention needs. Run only one connector instance per output
directory. Existing jobs and downloads survive restarts;
jobs interrupted by a restart report failure when next queried. Only one job runs
at a time; requests while busy return an error. Requests are limited to 1 MiB,
30 scenes and 120 seconds. These limits are not a substitute for OS isolation.

## Connect Claude Code

Once your proxy and TLS are configured, set the same token securely in the
Claude Code machine's environment and run:

```powershell
claude mcp add --transport http --header "Authorization: Bearer $env:MOTION_CONNECTOR_TOKEN" motion-forge https://your-host.example/mcp
```

This command stores connection configuration, including the header, in Claude
Code's configuration; protect that file and your terminal environment. Rotate
the token on both machines if it is exposed. Verify with `claude mcp list` or
`/mcp` inside Claude Code. Then ask Claude to create a clip with Motion Forge.
Choose a format, palette and music; review the stills before asking it to render.

The tools are `motion_reference`, `motion_submit`, and `motion_job`. The submit
tool accepts a complete motion spec, format, optional named palette, mode
(`project`, `stills`, `video`) and music (`keep` or `auto`). Custom palettes can
be included in the spec by omitting the named palette. `project` compiles and
validates; `stills` and `video` also produce the requested media. All modes
return a job ID; poll until `completed` or `failed`, and inspect the error and
log on failure. External music files and uploads are not supported. Specs that
use extension components are refused, because the connector has no way to record
model approvals; render those with `compose.cjs`. The
connector does not automatically enforce user approval before a video job.

The completed job returns relative `download` paths. Use your HTTPS origin and
the same token to download them; paths are not public links. For example:

```powershell
$headers = @{ Authorization = "Bearer $env:MOTION_CONNECTOR_TOKEN" }
Invoke-WebRequest -Headers $headers -Uri 'https://your-host.example/artifacts/<job-id>/<file-name>' -OutFile 'clip.mp4'
```

Do not paste tokens into chat. Allow Claude Code access to a safely configured
client environment if it should download files itself. Tokens are never embedded
in the returned download paths.

## Checks

`node --test tests\connector.test.cjs` exercises the MCP client, authentication,
compilation and downloads. With rendering prerequisites configured, also run
`$env:MOTION_CONNECTOR_RENDER_TEST='1'; node --test tests\connector.test.cjs`
to produce and download temporary stills and an MP4.
