#!/usr/bin/env bash
set -euo pipefail

# Nestify One-Command Terraform + Puppet Provisioning Script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TF_DIR="${SCRIPT_DIR}/../terraform"
PUPPET_DIR="${SCRIPT_DIR}/../puppet"
SECRETS_FILE="${PUPPET_DIR}/hiera/secrets.yaml"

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
INSTANCE_ID="$(terraform -chdir="${TF_DIR}" output -raw app_instance_id)"
AWS_REGION="$(aws configure get region || echo "ap-south-1")"

echo "==> Infrastructure provisioned: ${INSTANCE_ID} (${APP_IP})"
echo "==> Cloud-init is running Puppet 8 bootstrap on ${INSTANCE_ID}..."

if [[ -f "${SECRETS_FILE}" ]] && command -v aws >/dev/null 2>&1; then
  echo "==> Step 4: Waiting for AWS SSM Agent on ${INSTANCE_ID} (works even when port 22 is blocked)..."
  for _ in $(seq 1 30); do
    PING_STATUS="$(aws --no-cli-pager ssm describe-instance-information \
      --region "${AWS_REGION}" \
      --filters "Key=InstanceIds,Values=${INSTANCE_ID}" \
      --query "InstanceInformationList[0].PingStatus" --output text 2>/dev/null || echo "None")"
    if [[ "${PING_STATUS}" == "Online" ]]; then
      break
    fi
    sleep 10
  done

  if [[ "${PING_STATUS:-None}" == "Online" ]]; then
    echo "==> Step 5: Syncing secrets.yaml and running Puppet apply via SSM..."
    SECRETS_B64="$(base64 -w 0 "${SECRETS_FILE}")"
    PARAMS="$(python3 -c "import json; print(json.dumps({'commands': [
      'cloud-init status --wait || true',
      'mkdir -p /opt/nestify/devops/puppet/hiera',
      'echo ${SECRETS_B64} | base64 -d > /opt/nestify/devops/puppet/hiera/secrets.yaml',
      'chmod 600 /opt/nestify/devops/puppet/hiera/secrets.yaml',
      '/opt/puppetlabs/bin/puppet apply --modulepath=/opt/nestify/devops/puppet/modules --hiera_config=/opt/nestify/devops/puppet/hiera.yaml /opt/nestify/devops/puppet/manifests/site.pp'
    ]}))")"

    CMD_ID="$(aws --no-cli-pager ssm send-command \
      --instance-ids "${INSTANCE_ID}" \
      --region "${AWS_REGION}" \
      --document-name "AWS-RunShellScript" \
      --parameters "${PARAMS}" \
      --query "Command.CommandId" --output text)"

    while true; do
      CMD_STATUS="$(aws --no-cli-pager ssm get-command-invocation \
        --command-id "${CMD_ID}" \
        --instance-id "${INSTANCE_ID}" \
        --region "${AWS_REGION}" \
        --query "Status" --output text 2>/dev/null || echo "Pending")"
      echo "    SSM Puppet status: ${CMD_STATUS}"
      [[ "${CMD_STATUS}" != "Pending" && "${CMD_STATUS}" != "InProgress" && "${CMD_STATUS}" != "Delayed" ]] && break
      sleep 10
    done

    aws --no-cli-pager ssm get-command-invocation \
      --command-id "${CMD_ID}" \
      --instance-id "${INSTANCE_ID}" \
      --region "${AWS_REGION}" \
      --query "[Status,StandardOutputContent,StandardErrorContent]" --output text
  else
    echo "WARNING: SSM did not come online within 5 minutes. Check EC2 console logs."
  fi
else
  echo "==> Note: ${SECRETS_FILE} or aws CLI not found locally; skipped SSM secrets upload."
fi

echo "==> Live URL: http://${APP_IP}"
echo "==> Healthcheck: http://${APP_IP}/healthz"
echo "==> To stop AWS billing when finished: terraform -chdir=devops/terraform destroy"
