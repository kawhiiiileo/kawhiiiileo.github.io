#!/usr/bin/env bash
set -euo pipefail

if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
  if [[ -n "${RUNNER_TOOL_CACHE:-}" ]]; then
    ruby_bin=$(printf '%s\n' "$RUNNER_TOOL_CACHE"/Ruby/3.3.*/x64/bin | sort -V | tail -1)
    if [[ -x "$ruby_bin/ruby" ]]; then
      export PATH="$ruby_bin:$PATH"
    fi
  fi
  export BUNDLE_PATH="${BUNDLE_PATH:-vendor/bundle}"
fi

bundle check || bundle install --jobs 4 --retry 2
JEKYLL_ENV=production bundle exec jekyll build --strict_front_matter --destination dist

if [[ -f public/gs_data_shieldsio.json ]]; then
  cp public/gs_data_shieldsio.json dist/gs_data_shieldsio.json
fi
