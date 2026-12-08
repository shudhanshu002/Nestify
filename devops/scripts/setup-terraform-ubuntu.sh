#!/usr/bin/env bash
set -euo pipefail

# Install Terraform on Ubuntu (Jammy/Noble) and run formatting, init, and validation checks.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TF_DIR="$(cd "${SCRIPT_DIR}/../terraform" && pwd)"

if ! command -v terraform >/dev/null 2>&1; then
  echo "==> Installing HashiCorp Terraform..."
  sudo apt-get update -y
  sudo apt-get install -y gnupg software-properties-common wget lsb-release
  wget -qO- https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
  echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list >/dev/null
  sudo apt-get update -y
  sudo apt-get install -y terraform
fi

terraform version

echo "==> Checking Terraform formatting..."
terraform -chdir="${TF_DIR}" fmt -check -recursive

echo "==> Initializing Terraform providers (offline validation mode)..."
terraform -chdir="${TF_DIR}" init -backend=false

echo "==> Validating Terraform configuration..."
terraform -chdir="${TF_DIR}" validate

echo "==> Terraform setup and validation passed!"
echo "Next steps for live AWS deployment:"
echo "  1. cp devops/terraform/terraform.tfvars.example devops/terraform/terraform.tfvars"
echo "  2. Edit devops/terraform/terraform.tfvars (ssh_key_name, allowed_ssh_cidrs, domain_name)"
echo "  3. aws configure   # set AWS credentials for ap-south-1"
echo "  4. bash devops/scripts/deploy.sh"
