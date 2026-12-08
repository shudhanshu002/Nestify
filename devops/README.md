# Nestify DevOps Implementation (`devops_implementation`)

This directory implements **step-by-step Infrastructure as Code (Terraform)** and **Configuration Management (Puppet 8)** for deploying the full Nestify platform (React/Vite SPA + Express API + Socket.io + Nginx + UFW).

---

## Architecture Flow

```text
  Terraform (devops/terraform)
    ├── modules/network  ──> VPC, 2 Public Subnets, IGW, Route Table, Security Group
    ├── modules/storage  ──> Encrypted S3 Bucket (AES256, Versioning, Public Block)
    └── modules/compute  ──> Ubuntu 22.04 EC2 + Elastic IP + IAM Role + Cloud-Init
                                 │
                                 ├─ Writes /etc/nestify/puppet-facts.yaml
                                 ├─ Generates devops/puppet/hiera/terraform_facts.yaml
                                 └─ Bootstraps Puppet 8 Agent & executes `puppet apply`
                                         │
                                         ▼
  Puppet (devops/puppet)
    ├── nestify::base     ──> System user, fail2ban, core packages, directories
    ├── nestify::nodejs   ──> Node.js 20 LTS via NodeSource
    ├── nestify::backend  ──> Git sync, `npm ci --omit=dev`, `.env`, systemd service (:5000)
    ├── nestify::frontend ──> `.env.production`, Vite production build -> /var/www/nestify/dist
    ├── nestify::nginx    ──> SPA fallback, `/api/` HTTP proxy, `/socket.io/` WebSocket proxy
    └── nestify::firewall ──> UFW enforcing 22/80/443 open and direct :5000 blocked
```

---

## Step-by-Step Deployment Guide

### Step 1: Configure Terraform Variables
```bash
cd devops/terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your ssh_key_name, allowed_ssh_cidrs, and domain_name
```

### Step 2: Provision Cloud Infrastructure with Terraform
```bash
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -out=tfplan
terraform apply tfplan
```
Terraform will:
1. Provision the VPC, subnets, Elastic IP, security groups, IAM profile, and S3 backup bucket.
2. Export infrastructure outputs to [`devops/puppet/hiera/terraform_facts.yaml`](puppet/hiera/terraform_facts.yaml.example).
3. Run `cloud-init.yaml.tftpl` on first boot to install Puppet 8 and execute `puppet apply`.

### Step 3: Customize Puppet Environment & Secrets
Update non-secret or encrypted secrets in `devops/puppet/hiera/common.yaml` (or use `eyaml` / AWS Secrets Manager):
- `nestify::mongodb_uri`
- `nestify::jwt_secret`
- `nestify::razorpay_key_id` & `nestify::razorpay_key_secret`
- `nestify::ultramsg_instance_id` & `nestify::ultramsg_token`
- `nestify::cloudinary_name`, `cloudinary_api_key`, `cloudinary_api_secret`

### Step 4: Re-Run Puppet Convergence Manually (Anytime)
```bash
ssh ubuntu@<APP_PUBLIC_IP>
sudo /opt/puppetlabs/bin/puppet apply \
  --modulepath=/opt/nestify/devops/puppet/modules \
  --hiera_config=/opt/nestify/devops/puppet/hiera.yaml \
  /opt/nestify/devops/puppet/manifests/site.pp
```

Or run the combined script from your workstation:
```bash
bash devops/scripts/deploy.sh
```

---

## CI Validation
Every push to `devops_implementation` triggers [devops-validate.yml](../.github/workflows/devops-validate.yml) to validate:
- `terraform fmt -check -recursive`
- `terraform init -backend=false && terraform validate`
- `puppet parser validate` on all `.pp` manifests
- `puppet epp validate` on all `.epp` templates
