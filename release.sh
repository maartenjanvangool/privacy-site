#!/bin/bash
set -euo pipefail

# Same command Deno Deploy runs (deno.json -> deploy.build). robots.txt ships from
# public/ so the build is self-contained.
deno task build
