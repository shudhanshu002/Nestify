#!/usr/bin/env bash
set -euo pipefail

# Nestify Step-by-Step Terraform + Puppet Provisioning Script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TF_DIR="${SCRIPT_DIR}/../terraform"
PUPPET_DIR="${SCRIPT_DIR}/../puppet"

echo "==> Step 1: Initializing Terraform in ${TF_DIR}"
terraform -chdir="${TF_DIR}" init

echo "==> Step 2: Formatting & Validating Terraform configuration"
terraform -chdir="${TF_DIR}" fmt -check -recursive
terraform -chdir="${TF_DIR}" validate

echo "==> Step 3: Reviewing execution plan"
terraform -chdir="${TF_DIR}" plan -out=tfplan

read -rp "Apply Terraform infrastructure plan? [y/N]: " CONFIRM
if [[ "${CONFIRM}" =~ ^[Yy]$ ]]; then
  terraform -chdir="${TF_DIR}" apply tfplan
  rm -f "${TF_DIR}/tfplan"
else
  echo "Aborted before apply."
  rm -f "${TF_DIR}/tfplan"
  exit 0
fi

APP_IP="$(terraform -chdir="${TF_DIR}" output -raw app_public_ip)"
echo "==> Infrastructure provisioned. Elastic IP: ${APP_IP}"
echo "==> Terraform exported Hiera facts to ${PUPPET_DIR}/hiera/terraform_facts.yaml"
echo "==> Cloud-init on ${APP_IP} is now installing Puppet Agent and applying manifests."
echo "To re-run Puppet convergence manually over SSH:"
echo "  ssh ubuntu@${APP_IP} 'sudo /opt/puppetlabs/bin/puppet apply --modulepath=/opt/nestify/devops/puppet/modules --hiera_config=/opt/nestify/devops/puppet/hiera.yaml /opt/nestify/devops/puppet/manifests/site.pp'"
