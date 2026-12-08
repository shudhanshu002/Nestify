#!/usr/bin/env bash
set -euo pipefail

# Bootstrap Puppet 8 on Ubuntu 22.04 (Jammy) / 24.04 (Noble) and apply Nestify manifests.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PUPPET_DIR="$(cd "${SCRIPT_DIR}/../puppet" && pwd)"
APPLY_FLAG="${1:---noop}"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Please run with sudo: sudo bash $0 [--apply|--noop]"
  exit 1
fi

CODENAME="$(. /etc/os-release && echo "${VERSION_CODENAME}")"
DEB_URL="https://apt.puppet.com/puppet8-release-${CODENAME}.deb"

if ! command -v /opt/puppetlabs/bin/puppet >/dev/null 2>&1; then
  echo "==> Installing Puppet 8 Agent for Ubuntu (${CODENAME})..."
  apt-get update -y
  apt-get install -y curl gnupg lsb-release ca-certificates
  curl -fsSL "${DEB_URL}" -o /tmp/puppet8-release.deb
  dpkg -i /tmp/puppet8-release.deb
  rm -f /tmp/puppet8-release.deb
  apt-get update -y
  apt-get install -y puppet-agent
fi

if [[ ! -f "${PUPPET_DIR}/hiera/secrets.yaml" ]]; then
  echo "WARNING: ${PUPPET_DIR}/hiera/secrets.yaml not found. Falling back to common.yaml defaults."
  echo "Copy ${PUPPET_DIR}/hiera/secrets.yaml.example to ${PUPPET_DIR}/hiera/secrets.yaml before live deployment."
fi

echo "==> Validating Puppet manifests, templates, and module metadata..."
/opt/puppetlabs/bin/puppet module list --modulepath="${PUPPET_DIR}/modules" >/dev/null
for f in $(find "${PUPPET_DIR}" -name '*.pp'); do
  /opt/puppetlabs/bin/puppet parser validate "${f}"
done
for t in $(find "${PUPPET_DIR}" -name '*.epp'); do
  /opt/puppetlabs/bin/puppet epp validate "${t}"
done

if [[ "${APPLY_FLAG}" == "--apply" ]]; then
  echo "==> Applying Nestify Puppet catalog..."
  /opt/puppetlabs/bin/puppet apply \
    --modulepath="${PUPPET_DIR}/modules" \
    --hiera_config="${PUPPET_DIR}/hiera.yaml" \
    "${PUPPET_DIR}/manifests/site.pp"
else
  echo "==> Running Puppet dry-run (--noop). Pass --apply to enforce changes."
  /opt/puppetlabs/bin/puppet apply --noop \
    --modulepath="${PUPPET_DIR}/modules" \
    --hiera_config="${PUPPET_DIR}/hiera.yaml" \
    "${PUPPET_DIR}/manifests/site.pp"
fi
