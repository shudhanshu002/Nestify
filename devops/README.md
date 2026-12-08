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

### Step 2: Validate & Provision Cloud Infrastructure with Terraform
Validate locally first (installs Terraform on Ubuntu/WSL if needed and runs `fmt`, `init`, `validate`):
```bash
bash devops/scripts/setup-terraform-ubuntu.sh
```

Or run Terraform commands manually:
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
Copy the Hiera secrets template (never commit `secrets.yaml` — it is gitignored) and fill your credentials:
```bash
cp devops/puppet/hiera/secrets.yaml.example devops/puppet/hiera/secrets.yaml
```
Configure:
- `nestify::domain_name`
- `nestify::mongodb_uri`
- `nestify::jwt_secret`
- `nestify::email_user`, `email_pass`, `email_from`
- `nestify::google_client_id`
- `nestify::razorpay_key_id` & `nestify::razorpay_key_secret`
- `nestify::ultramsg_instance_id` & `nestify::ultramsg_token`
- `nestify::cloudinary_name`, `cloudinary_api_key`, `cloudinary_api_secret`

### Step 4: Validate & Apply Puppet
**Validate locally on Windows (Docker Desktop or Puppet PDK):**
```powershell
powershell -ExecutionPolicy Bypass -File devops/scripts/validate-puppet.ps1
```

**Dry-run or apply directly on Ubuntu 22.04 / 24.04:**
```bash
sudo bash devops/scripts/setup-puppet-ubuntu.sh --noop   # dry-run
sudo bash devops/scripts/setup-puppet-ubuntu.sh --apply  # live apply
```

Or run the combined one-command deployment script (provisions AWS with Terraform, waits for SSM, uploads `secrets.yaml`, and converges Puppet automatically):
```bash
bash devops/scripts/deploy.sh
```

To tear down all AWS infrastructure and stop billing when finished:
```bash
terraform -chdir=devops/terraform destroy
```

---

## CI Validation
Every push to `devops_implementation` triggers [devops-validate.yml](../.github/workflows/devops-validate.yml) to validate:
- `terraform fmt -check -recursive`
- `terraform init -backend=false && terraform validate`
- `puppet parser validate` on all `.pp` manifests
- `puppet epp validate` on all `.epp` templates
